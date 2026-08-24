import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { pool } from '../config/database.js';
import {
  AttendanceWithDetails,
  CreateAttendanceDTO,
  BulkAttendanceDTO,
  UpdateAttendanceDTO,
  AttendanceQueryOptions,
  AttendanceSummaryResult,
  PaginatedAttendanceResult,
  SubjectAttendanceSummary,
} from '../models/attendance.model.js';

export class AttendanceService {
  /**
   * Helper: Get teacher ID for a given user ID
   */
  public static async getTeacherIdByUserId(userId: number): Promise<number | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM teachers WHERE user_id = ? LIMIT 1',
      [userId]
    );
    return rows.length > 0 ? rows[0].id : null;
  }

  /**
   * Helper: Get student ID for a given user ID
   */
  public static async getStudentIdByUserId(userId: number): Promise<number | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM students WHERE user_id = ? LIMIT 1',
      [userId]
    );
    return rows.length > 0 ? rows[0].id : null;
  }

  /**
   * Helper: Check if a teacher is assigned to a subject and class
   */
  public static async verifyTeacherAssignment(
    teacherId: number,
    classId: number,
    subjectId: number
  ): Promise<boolean> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM teacher_subjects WHERE teacher_id = ? AND class_id = ? AND subject_id = ? LIMIT 1',
      [teacherId, classId, subjectId]
    );
    return rows.length > 0;
  }

  /**
   * Helper: Check if a subject is assigned to a class
   */
  public static async verifySubjectAssignedToClass(
    subjectId: number,
    classId: number
  ): Promise<boolean> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM teacher_subjects WHERE subject_id = ? AND class_id = ? LIMIT 1',
      [subjectId, classId]
    );
    return rows.length > 0;
  }

  /**
   * Helper: Check if student has an active enrollment in a class
   */
  public static async verifyStudentActiveEnrollment(
    studentId: number,
    classId: number
  ): Promise<boolean> {
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT id FROM student_enrollments WHERE student_id = ? AND class_id = ? AND status = 'active' LIMIT 1",
      [studentId, classId]
    );
    return rows.length > 0;
  }

  /**
   * List paginated attendance records with multi-criteria filters and RBAC enforcement
   */
  public static async getAttendance(
    options: AttendanceQueryOptions,
    currentUser: { id: number; role: string }
  ): Promise<PaginatedAttendanceResult> {
    const page = Math.max(1, Number(options.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(options.limit) || 10));
    const offset = (page - 1) * limit;

    const whereClauses: string[] = [];
    const queryParams: any[] = [];

    // RBAC: Student can ONLY view their own attendance records
    if (currentUser.role === 'student') {
      const studentId = await this.getStudentIdByUserId(currentUser.id);
      if (!studentId) {
        return {
          attendance: [],
          pagination: { page, limit, total: 0, totalPages: 0 },
        };
      }
      if (options.studentId && options.studentId !== studentId) {
        const error: any = new Error('Access denied: You can only view your own attendance records');
        error.statusCode = 403;
        throw error;
      }
      whereClauses.push('a.student_id = ?');
      queryParams.push(studentId);
    } else if (currentUser.role === 'teacher') {
      // RBAC: Teacher can ONLY view attendance for assigned class/subject combinations
      const teacherId = await this.getTeacherIdByUserId(currentUser.id);
      if (!teacherId) {
        return {
          attendance: [],
          pagination: { page, limit, total: 0, totalPages: 0 },
        };
      }

      if (options.classId && options.subjectId) {
        const isAssigned = await this.verifyTeacherAssignment(teacherId, options.classId, options.subjectId);
        if (!isAssigned) {
          const error: any = new Error('Access denied: You are not assigned to this class and subject');
          error.statusCode = 403;
          throw error;
        }
      }

      whereClauses.push(
        `EXISTS (
          SELECT 1 FROM teacher_subjects ts 
          WHERE ts.teacher_id = ? AND ts.class_id = a.class_id AND ts.subject_id = a.subject_id
        )`
      );
      queryParams.push(teacherId);

      if (options.studentId) {
        whereClauses.push('a.student_id = ?');
        queryParams.push(options.studentId);
      }
    } else {
      // Admin: Can filter by any studentId
      if (options.studentId) {
        whereClauses.push('a.student_id = ?');
        queryParams.push(options.studentId);
      }
    }

    // Common Filters
    if (options.classId) {
      whereClauses.push('a.class_id = ?');
      queryParams.push(options.classId);
    }
    if (options.subjectId) {
      whereClauses.push('a.subject_id = ?');
      queryParams.push(options.subjectId);
    }
    if (options.date) {
      whereClauses.push('a.attendance_date = ?');
      queryParams.push(options.date);
    }
    if (options.startDate) {
      whereClauses.push('a.attendance_date >= ?');
      queryParams.push(options.startDate);
    }
    if (options.endDate) {
      whereClauses.push('a.attendance_date <= ?');
      queryParams.push(options.endDate);
    }
    if (options.status) {
      whereClauses.push('a.status = ?');
      queryParams.push(options.status);
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    const allowedSortColumns: Record<string, string> = {
      id: 'a.id',
      attendance_date: 'a.attendance_date',
      status: 'a.status',
      created_at: 'a.created_at',
    };

    const sortBy = options.sortBy && allowedSortColumns[options.sortBy]
      ? allowedSortColumns[options.sortBy]
      : 'a.attendance_date';
    const sortOrder = options.sortOrder === 'ASC' ? 'ASC' : 'DESC';

    // 1. Get total count
    const [countRows] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) as total
       FROM attendance a
       ${whereSql}`,
      queryParams
    );
    const total = Number(countRows[0]?.total) || 0;
    const totalPages = Math.ceil(total / limit);

    // 2. Fetch paginated records with complete joined relations
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        a.id,
        DATE_FORMAT(a.attendance_date, '%Y-%m-%d') as attendance_date,
        a.status,
        a.remarks,
        a.created_at,
        a.updated_at,
        s.id as student_id,
        s.student_number,
        s.full_name as student_name,
        c.id as class_id,
        c.name as class_name,
        c.division as class_division,
        c.semester as class_semester,
        co.id as course_id,
        co.name as course_name,
        co.code as course_code,
        sub.id as subject_id,
        sub.name as subject_name,
        sub.code as subject_code,
        u.id as marked_by_id,
        COALESCE(t.full_name, u.username) as marked_by_name,
        u.role as marked_by_role
       FROM attendance a
       JOIN students s ON a.student_id = s.id
       JOIN classes c ON a.class_id = c.id
       JOIN courses co ON c.course_id = co.id
       JOIN subjects sub ON a.subject_id = sub.id
       JOIN users u ON a.marked_by = u.id
       LEFT JOIN teachers t ON t.user_id = u.id
       ${whereSql}
       ORDER BY ${sortBy} ${sortOrder}, a.id DESC
       LIMIT ? OFFSET ?`,
      [...queryParams, limit, offset]
    );

    const attendance: AttendanceWithDetails[] = rows.map((row) => ({
      id: row.id,
      student: {
        id: row.student_id,
        studentNumber: row.student_number,
        fullName: row.student_name,
      },
      class: {
        id: row.class_id,
        name: row.class_name,
        division: row.class_division,
        semester: row.class_semester,
      },
      course: {
        id: row.course_id,
        name: row.course_name,
        code: row.course_code,
      },
      subject: {
        id: row.subject_id,
        name: row.subject_name,
        code: row.subject_code,
      },
      attendanceDate: row.attendance_date,
      status: row.status,
      remarks: row.remarks || null,
      markedBy: {
        id: row.marked_by_id,
        name: row.marked_by_name,
        role: row.marked_by_role,
      },
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));

    return {
      attendance,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  /**
   * Get single attendance record with full joined details
   */
  public static async getAttendanceById(
    id: number,
    currentUser: { id: number; role: string }
  ): Promise<AttendanceWithDetails | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        a.id,
        DATE_FORMAT(a.attendance_date, '%Y-%m-%d') as attendance_date,
        a.status,
        a.remarks,
        a.created_at,
        a.updated_at,
        s.id as student_id,
        s.user_id as student_user_id,
        s.student_number,
        s.full_name as student_name,
        c.id as class_id,
        c.name as class_name,
        c.division as class_division,
        c.semester as class_semester,
        co.id as course_id,
        co.name as course_name,
        co.code as course_code,
        sub.id as subject_id,
        sub.name as subject_name,
        sub.code as subject_code,
        u.id as marked_by_id,
        COALESCE(t.full_name, u.username) as marked_by_name,
        u.role as marked_by_role
       FROM attendance a
       JOIN students s ON a.student_id = s.id
       JOIN classes c ON a.class_id = c.id
       JOIN courses co ON c.course_id = co.id
       JOIN subjects sub ON a.subject_id = sub.id
       JOIN users u ON a.marked_by = u.id
       LEFT JOIN teachers t ON t.user_id = u.id
       WHERE a.id = ?
       LIMIT 1`,
      [id]
    );

    if (rows.length === 0) return null;
    const row = rows[0];

    // RBAC validation
    if (currentUser.role === 'student' && row.student_user_id !== currentUser.id) {
      const error: any = new Error('Access denied: You cannot view another student’s attendance record');
      error.statusCode = 403;
      throw error;
    }

    if (currentUser.role === 'teacher') {
      const teacherId = await this.getTeacherIdByUserId(currentUser.id);
      if (!teacherId) {
        const error: any = new Error('Teacher record not found');
        error.statusCode = 403;
        throw error;
      }
      const isAssigned = await this.verifyTeacherAssignment(teacherId, row.class_id, row.subject_id);
      if (!isAssigned) {
        const error: any = new Error('Access denied: You are not assigned to this class and subject');
        error.statusCode = 403;
        throw error;
      }
    }

    return {
      id: row.id,
      student: {
        id: row.student_id,
        studentNumber: row.student_number,
        fullName: row.student_name,
      },
      class: {
        id: row.class_id,
        name: row.class_name,
        division: row.class_division,
        semester: row.class_semester,
      },
      course: {
        id: row.course_id,
        name: row.course_name,
        code: row.course_code,
      },
      subject: {
        id: row.subject_id,
        name: row.subject_name,
        code: row.subject_code,
      },
      attendanceDate: row.attendance_date,
      status: row.status,
      remarks: row.remarks || null,
      markedBy: {
        id: row.marked_by_id,
        name: row.marked_by_name,
        role: row.marked_by_role,
      },
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  /**
   * Get attendance summary metrics (Total, Present, Absent, Late, Percentage, and optional Subject breakdown)
   */
  public static async getAttendanceSummary(
    params: {
      studentId?: number;
      classId?: number;
      subjectId?: number;
      startDate?: string;
      endDate?: string;
    },
    currentUser: { id: number; role: string }
  ): Promise<AttendanceSummaryResult> {
    const whereClauses: string[] = [];
    const queryParams: any[] = [];

    // RBAC: Student
    if (currentUser.role === 'student') {
      const studentId = await this.getStudentIdByUserId(currentUser.id);
      if (!studentId) {
        return { total: 0, present: 0, absent: 0, late: 0, percentage: 0 };
      }
      if (params.studentId && params.studentId !== studentId) {
        const error: any = new Error('Access denied: You can only view your own attendance summary');
        error.statusCode = 403;
        throw error;
      }
      whereClauses.push('a.student_id = ?');
      queryParams.push(studentId);
    } else if (currentUser.role === 'teacher') {
      const teacherId = await this.getTeacherIdByUserId(currentUser.id);
      if (!teacherId) {
        return { total: 0, present: 0, absent: 0, late: 0, percentage: 0 };
      }

      if (params.classId && params.subjectId) {
        const isAssigned = await this.verifyTeacherAssignment(teacherId, params.classId, params.subjectId);
        if (!isAssigned) {
          const error: any = new Error('Access denied: You are not assigned to this class and subject');
          error.statusCode = 403;
          throw error;
        }
      }

      whereClauses.push(
        `EXISTS (
          SELECT 1 FROM teacher_subjects ts 
          WHERE ts.teacher_id = ? AND ts.class_id = a.class_id AND ts.subject_id = a.subject_id
        )`
      );
      queryParams.push(teacherId);

      if (params.studentId) {
        whereClauses.push('a.student_id = ?');
        queryParams.push(params.studentId);
      }
    } else {
      if (params.studentId) {
        whereClauses.push('a.student_id = ?');
        queryParams.push(params.studentId);
      }
    }

    if (params.classId) {
      whereClauses.push('a.class_id = ?');
      queryParams.push(params.classId);
    }
    if (params.subjectId) {
      whereClauses.push('a.subject_id = ?');
      queryParams.push(params.subjectId);
    }
    if (params.startDate) {
      whereClauses.push('a.attendance_date >= ?');
      queryParams.push(params.startDate);
    }
    if (params.endDate) {
      whereClauses.push('a.attendance_date <= ?');
      queryParams.push(params.endDate);
    }

    const whereSql = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    // 1. Overall stats
    const [statsRows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present,
        SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as absent,
        SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END) as late
       FROM attendance a
       ${whereSql}`,
      queryParams
    );

    const total = Number(statsRows[0]?.total) || 0;
    const present = Number(statsRows[0]?.present) || 0;
    const absent = Number(statsRows[0]?.absent) || 0;
    const late = Number(statsRows[0]?.late) || 0;
    const percentage = total > 0 ? Math.round(((present + late) / total) * 100 * 10) / 10 : 0;

    let subjectBreakdown: SubjectAttendanceSummary[] | undefined;

    // 2. If studentId is present or requested by a student, compute subject breakdown
    if (params.studentId || currentUser.role === 'student') {
      const [subjectRows] = await pool.query<RowDataPacket[]>(
        `SELECT 
          sub.id as subject_id,
          sub.name as subject_name,
          sub.code as subject_code,
          COUNT(a.id) as total,
          SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present,
          SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as absent,
          SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END) as late
         FROM attendance a
         JOIN subjects sub ON a.subject_id = sub.id
         ${whereSql}
         GROUP BY sub.id, sub.name, sub.code
         ORDER BY sub.name ASC`,
        queryParams
      );

      subjectBreakdown = subjectRows.map((r) => {
        const subTotal = Number(r.total) || 0;
        const subPresent = Number(r.present) || 0;
        const subAbsent = Number(r.absent) || 0;
        const subLate = Number(r.late) || 0;
        const subPercentage = subTotal > 0 ? Math.round(((subPresent + subLate) / subTotal) * 100 * 10) / 10 : 0;
        return {
          subjectId: r.subject_id,
          subjectName: r.subject_name,
          subjectCode: r.subject_code,
          total: subTotal,
          present: subPresent,
          absent: subAbsent,
          late: subLate,
          percentage: subPercentage,
        };
      });
    }

    return {
      total,
      present,
      absent,
      late,
      percentage,
      subjectBreakdown,
    };
  }

  /**
   * Create single attendance record
   */
  public static async createAttendance(
    dto: CreateAttendanceDTO,
    currentUser: { id: number; role: string }
  ): Promise<AttendanceWithDetails> {
    // 1. Verify Student exists & active
    const [studentRows] = await pool.query<RowDataPacket[]>(
      'SELECT id, status FROM students WHERE id = ? LIMIT 1',
      [dto.studentId]
    );
    if (studentRows.length === 0) {
      const error: any = new Error('Student not found');
      error.statusCode = 404;
      throw error;
    }
    if (studentRows[0].status !== 'active') {
      const error: any = new Error('Cannot record attendance for an inactive student');
      error.statusCode = 400;
      throw error;
    }

    // 2. Verify Student is actively enrolled in the selected class
    const isEnrolled = await this.verifyStudentActiveEnrollment(dto.studentId, dto.classId);
    if (!isEnrolled) {
      const error: any = new Error('Student is not actively enrolled in the specified class division');
      error.statusCode = 400;
      throw error;
    }

    // 3. Verify Class exists & active
    const [classRows] = await pool.query<RowDataPacket[]>(
      'SELECT id, status FROM classes WHERE id = ? LIMIT 1',
      [dto.classId]
    );
    if (classRows.length === 0) {
      const error: any = new Error('Class division not found');
      error.statusCode = 404;
      throw error;
    }
    if (classRows[0].status !== 'active') {
      const error: any = new Error('Cannot record attendance for an inactive class');
      error.statusCode = 400;
      throw error;
    }

    // 4. Verify Subject exists & active
    const [subjectRows] = await pool.query<RowDataPacket[]>(
      'SELECT id, status FROM subjects WHERE id = ? LIMIT 1',
      [dto.subjectId]
    );
    if (subjectRows.length === 0) {
      const error: any = new Error('Subject not found');
      error.statusCode = 404;
      throw error;
    }
    if (subjectRows[0].status !== 'active') {
      const error: any = new Error('Cannot record attendance for an inactive subject');
      error.statusCode = 400;
      throw error;
    }

    // 5. Verify Subject is assigned to that Class
    const isSubjectAssigned = await this.verifySubjectAssignedToClass(dto.subjectId, dto.classId);
    if (!isSubjectAssigned) {
      const error: any = new Error('Subject is not assigned to the selected class division');
      error.statusCode = 400;
      throw error;
    }

    // 6. Teacher RBAC authorization
    if (currentUser.role === 'teacher') {
      const teacherId = await this.getTeacherIdByUserId(currentUser.id);
      if (!teacherId) {
        const error: any = new Error('Teacher record not found for authenticated user');
        error.statusCode = 403;
        throw error;
      }
      const isAssigned = await this.verifyTeacherAssignment(teacherId, dto.classId, dto.subjectId);
      if (!isAssigned) {
        const error: any = new Error('You are not authorized to mark attendance for this class and subject');
        error.statusCode = 403;
        throw error;
      }
    }

    // 7. Check duplicate attendance
    const [duplicateRows] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM attendance WHERE student_id = ? AND class_id = ? AND subject_id = ? AND attendance_date = ? LIMIT 1',
      [dto.studentId, dto.classId, dto.subjectId, dto.attendanceDate]
    );
    if (duplicateRows.length > 0) {
      const error: any = new Error('Attendance record already exists for this student, class, subject, and date');
      error.statusCode = 409;
      throw error;
    }

    // 8. Insert record
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO attendance (student_id, class_id, subject_id, attendance_date, status, remarks, marked_by)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        dto.studentId,
        dto.classId,
        dto.subjectId,
        dto.attendanceDate,
        dto.status,
        dto.remarks || null,
        currentUser.id,
      ]
    );

    const created = await this.getAttendanceById(result.insertId, currentUser);
    return created!;
  }

  /**
   * Create or batch update bulk attendance within a database transaction
   */
  public static async createBulkAttendance(
    dto: BulkAttendanceDTO,
    currentUser: { id: number; role: string }
  ): Promise<{ message: string; count: number; records: AttendanceWithDetails[] }> {
    // 1. Verify Class exists & active
    const [classRows] = await pool.query<RowDataPacket[]>(
      'SELECT id, status FROM classes WHERE id = ? LIMIT 1',
      [dto.classId]
    );
    if (classRows.length === 0) {
      const error: any = new Error('Class division not found');
      error.statusCode = 404;
      throw error;
    }
    if (classRows[0].status !== 'active') {
      const error: any = new Error('Cannot record attendance for an inactive class');
      error.statusCode = 400;
      throw error;
    }

    // 2. Verify Subject exists & active
    const [subjectRows] = await pool.query<RowDataPacket[]>(
      'SELECT id, status FROM subjects WHERE id = ? LIMIT 1',
      [dto.subjectId]
    );
    if (subjectRows.length === 0) {
      const error: any = new Error('Subject not found');
      error.statusCode = 404;
      throw error;
    }
    if (subjectRows[0].status !== 'active') {
      const error: any = new Error('Cannot record attendance for an inactive subject');
      error.statusCode = 400;
      throw error;
    }

    // 3. Verify Subject assigned to Class
    const isSubjectAssigned = await this.verifySubjectAssignedToClass(dto.subjectId, dto.classId);
    if (!isSubjectAssigned) {
      const error: any = new Error('Subject is not assigned to the selected class division');
      error.statusCode = 400;
      throw error;
    }

    // 4. Teacher RBAC authorization
    if (currentUser.role === 'teacher') {
      const teacherId = await this.getTeacherIdByUserId(currentUser.id);
      if (!teacherId) {
        const error: any = new Error('Teacher record not found for authenticated user');
        error.statusCode = 403;
        throw error;
      }
      const isAssigned = await this.verifyTeacherAssignment(teacherId, dto.classId, dto.subjectId);
      if (!isAssigned) {
        const error: any = new Error('You are not authorized to mark attendance for this class and subject');
        error.statusCode = 403;
        throw error;
      }
    }

    // 5. Verify all students have active enrollment in this class
    for (const record of dto.records) {
      const isEnrolled = await this.verifyStudentActiveEnrollment(record.studentId, dto.classId);
      if (!isEnrolled) {
        const error: any = new Error(
          `Student ID ${record.studentId} is not actively enrolled in class ID ${dto.classId}`
        );
        error.statusCode = 400;
        throw error;
      }
    }

    // 6. Execute atomic MySQL transaction
    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      for (const record of dto.records) {
        await connection.query(
          `INSERT INTO attendance 
            (student_id, class_id, subject_id, attendance_date, status, remarks, marked_by)
           VALUES (?, ?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE 
            status = VALUES(status), 
            remarks = VALUES(remarks), 
            marked_by = VALUES(marked_by)`,
          [
            record.studentId,
            dto.classId,
            dto.subjectId,
            dto.attendanceDate,
            record.status,
            record.remarks || null,
            currentUser.id,
          ]
        );
      }

      await connection.commit();

      // Fetch newly created/updated records
      const [rows] = await pool.query<RowDataPacket[]>(
        `SELECT 
          a.id,
          DATE_FORMAT(a.attendance_date, '%Y-%m-%d') as attendance_date,
          a.status,
          a.remarks,
          a.created_at,
          a.updated_at,
          s.id as student_id,
          s.student_number,
          s.full_name as student_name,
          c.id as class_id,
          c.name as class_name,
          c.division as class_division,
          c.semester as class_semester,
          co.id as course_id,
          co.name as course_name,
          co.code as course_code,
          sub.id as subject_id,
          sub.name as subject_name,
          sub.code as subject_code,
          u.id as marked_by_id,
          COALESCE(t.full_name, u.username) as marked_by_name,
          u.role as marked_by_role
         FROM attendance a
         JOIN students s ON a.student_id = s.id
         JOIN classes c ON a.class_id = c.id
         JOIN courses co ON c.course_id = co.id
         JOIN subjects sub ON a.subject_id = sub.id
         JOIN users u ON a.marked_by = u.id
         LEFT JOIN teachers t ON t.user_id = u.id
         WHERE a.class_id = ? AND a.subject_id = ? AND a.attendance_date = ?
         ORDER BY s.student_number ASC`,
        [dto.classId, dto.subjectId, dto.attendanceDate]
      );

      const records: AttendanceWithDetails[] = rows.map((row) => ({
        id: row.id,
        student: {
          id: row.student_id,
          studentNumber: row.student_number,
          fullName: row.student_name,
        },
        class: {
          id: row.class_id,
          name: row.class_name,
          division: row.class_division,
          semester: row.class_semester,
        },
        course: {
          id: row.course_id,
          name: row.course_name,
          code: row.course_code,
        },
        subject: {
          id: row.subject_id,
          name: row.subject_name,
          code: row.subject_code,
        },
        attendanceDate: row.attendance_date,
        status: row.status,
        remarks: row.remarks || null,
        markedBy: {
          id: row.marked_by_id,
          name: row.marked_by_name,
          role: row.marked_by_role,
        },
        createdAt: row.created_at,
        updatedAt: row.updated_at,
      }));

      return {
        message: `Successfully recorded attendance for ${dto.records.length} students`,
        count: dto.records.length,
        records,
      };
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  /**
   * Update attendance status and remarks
   */
  public static async updateAttendance(
    id: number,
    dto: UpdateAttendanceDTO,
    currentUser: { id: number; role: string }
  ): Promise<AttendanceWithDetails> {
    const existing = await this.getAttendanceById(id, currentUser);
    if (!existing) {
      const error: any = new Error('Attendance record not found');
      error.statusCode = 404;
      throw error;
    }

    // RBAC: Student cannot update attendance
    if (currentUser.role === 'student') {
      const error: any = new Error('Access denied: Students cannot modify attendance records');
      error.statusCode = 403;
      throw error;
    }

    // RBAC: Teacher can update only for assigned subject and class
    if (currentUser.role === 'teacher') {
      const teacherId = await this.getTeacherIdByUserId(currentUser.id);
      if (!teacherId) {
        const error: any = new Error('Teacher record not found');
        error.statusCode = 403;
        throw error;
      }
      const isAssigned = await this.verifyTeacherAssignment(teacherId, existing.class.id, existing.subject.id);
      if (!isAssigned) {
        const error: any = new Error('Access denied: You are not assigned to this class and subject');
        error.statusCode = 403;
        throw error;
      }
    }

    const updates: string[] = [];
    const values: any[] = [];

    if (dto.status !== undefined) {
      updates.push('status = ?');
      values.push(dto.status);
    }
    if (dto.remarks !== undefined) {
      updates.push('remarks = ?');
      values.push(dto.remarks ? dto.remarks.trim() : null);
    }

    if (updates.length > 0) {
      updates.push('marked_by = ?');
      values.push(currentUser.id);

      values.push(id);
      await pool.query(
        `UPDATE attendance SET ${updates.join(', ')} WHERE id = ?`,
        values
      );
    }

    const updated = await this.getAttendanceById(id, currentUser);
    return updated!;
  }

  /**
   * Delete attendance record (Admin only)
   */
  public static async deleteAttendance(
    id: number,
    currentUser: { id: number; role: string }
  ): Promise<void> {
    if (currentUser.role !== 'admin') {
      const error: any = new Error('Access denied: Only system administrators can delete attendance records');
      error.statusCode = 403;
      throw error;
    }

    const [existing] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM attendance WHERE id = ? LIMIT 1',
      [id]
    );
    if (existing.length === 0) {
      const error: any = new Error('Attendance record not found');
      error.statusCode = 404;
      throw error;
    }

    await pool.query('DELETE FROM attendance WHERE id = ?', [id]);
  }
}
