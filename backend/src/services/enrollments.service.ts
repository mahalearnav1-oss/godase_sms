import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { pool } from '../config/database.js';
import {
  EnrollmentWithDetails,
  CreateEnrollmentDTO,
  TransferEnrollmentDTO,
  EnrollmentQueryOptions,
  PaginatedEnrollmentsResult,
  EnrollmentStatus,
} from '../models/enrollment.model.js';

export class EnrollmentsService {
  /**
   * Helper to format a database row into EnrollmentWithDetails
   */
  private static formatEnrollmentRow(row: any): EnrollmentWithDetails {
    // Format date string as YYYY-MM-DD
    let formattedDate = row.enrollment_date;
    if (row.enrollment_date instanceof Date) {
      formattedDate = row.enrollment_date.toISOString().split('T')[0];
    } else if (typeof row.enrollment_date === 'string' && row.enrollment_date.includes('T')) {
      formattedDate = row.enrollment_date.split('T')[0];
    }

    return {
      id: row.id,
      student: {
        id: row.student_id,
        studentNumber: row.student_number,
        fullName: row.student_name,
        email: row.student_email,
      },
      class: {
        id: row.class_id,
        name: row.class_name,
        division: row.division,
        semester: row.semester,
      },
      course: {
        id: row.course_id,
        name: row.course_name,
        code: row.course_code,
      },
      department: {
        id: row.department_id,
        name: row.department_name,
        code: row.department_code,
      },
      academicYear: row.academic_year,
      enrollmentDate: String(formattedDate),
      status: row.status,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }

  /**
   * List paginated enrollments with search, filters, and comprehensive joined details
   */
  public static async getEnrollments(
    options: EnrollmentQueryOptions
  ): Promise<PaginatedEnrollmentsResult> {
    const page = Math.max(1, Number(options.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(options.limit) || 10));
    const offset = (page - 1) * limit;

    const whereClauses: string[] = [];
    const queryParams: any[] = [];

    // Search against student number, name, and user email
    if (options.search && options.search.trim()) {
      const searchTerm = `%${options.search.trim()}%`;
      whereClauses.push(
        '(s.student_number LIKE ? OR s.full_name LIKE ? OR u.email LIKE ?)'
      );
      queryParams.push(searchTerm, searchTerm, searchTerm);
    }

    // Filter by academic year
    const academicYear = options.academicYear || options.academic_year;
    if (academicYear && academicYear.trim()) {
      whereClauses.push('se.academic_year = ?');
      queryParams.push(academicYear.trim());
    }

    // Filter by class ID
    const classId = options.classId ?? options.class_id;
    if (classId && Number(classId) > 0) {
      whereClauses.push('se.class_id = ?');
      queryParams.push(Number(classId));
    }

    // Filter by course ID
    const courseId = options.courseId ?? options.course_id;
    if (courseId && Number(courseId) > 0) {
      whereClauses.push('cl.course_id = ?');
      queryParams.push(Number(courseId));
    }

    // Filter by status
    if (options.status && options.status.trim()) {
      whereClauses.push('se.status = ?');
      queryParams.push(options.status.trim());
    }

    const whereSql =
      whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    const allowedSortColumns: Record<string, string> = {
      id: 'se.id',
      enrollment_date: 'se.enrollment_date',
      academic_year: 'se.academic_year',
      status: 'se.status',
      created_at: 'se.created_at',
    };

    const sortBy = options.sortBy && allowedSortColumns[options.sortBy]
      ? allowedSortColumns[options.sortBy]
      : 'se.id';
    const sortOrder = options.sortOrder === 'ASC' ? 'ASC' : 'DESC';

    // 1. Total matching count
    const [countRows] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) as total
       FROM student_enrollments se
       JOIN students s ON se.student_id = s.id
       JOIN users u ON s.user_id = u.id
       JOIN classes cl ON se.class_id = cl.id
       JOIN courses co ON cl.course_id = co.id
       JOIN departments d ON co.department_id = d.id
       ${whereSql}`,
      queryParams
    );
    const total = Number(countRows[0]?.total) || 0;
    const totalPages = Math.ceil(total / limit);

    // 2. Paginated rows
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        se.id,
        se.student_id,
        se.class_id,
        se.academic_year,
        se.enrollment_date,
        se.status,
        se.created_at,
        se.updated_at,
        s.student_number,
        s.full_name as student_name,
        u.email as student_email,
        cl.name as class_name,
        cl.division,
        cl.semester,
        cl.course_id,
        co.name as course_name,
        co.code as course_code,
        co.department_id,
        d.name as department_name,
        d.code as department_code
       FROM student_enrollments se
       JOIN students s ON se.student_id = s.id
       JOIN users u ON s.user_id = u.id
       JOIN classes cl ON se.class_id = cl.id
       JOIN courses co ON cl.course_id = co.id
       JOIN departments d ON co.department_id = d.id
       ${whereSql}
       ORDER BY ${sortBy} ${sortOrder}
       LIMIT ? OFFSET ?`,
      [...queryParams, limit, offset]
    );

    const enrollments = rows.map((row) => this.formatEnrollmentRow(row));

    return {
      enrollments,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  /**
   * Get single enrollment by ID
   */
  public static async getEnrollmentById(id: number): Promise<EnrollmentWithDetails | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        se.id,
        se.student_id,
        se.class_id,
        se.academic_year,
        se.enrollment_date,
        se.status,
        se.created_at,
        se.updated_at,
        s.student_number,
        s.full_name as student_name,
        u.email as student_email,
        cl.name as class_name,
        cl.division,
        cl.semester,
        cl.course_id,
        co.name as course_name,
        co.code as course_code,
        co.department_id,
        d.name as department_name,
        d.code as department_code
       FROM student_enrollments se
       JOIN students s ON se.student_id = s.id
       JOIN users u ON s.user_id = u.id
       JOIN classes cl ON se.class_id = cl.id
       JOIN courses co ON cl.course_id = co.id
       JOIN departments d ON co.department_id = d.id
       WHERE se.id = ?
       LIMIT 1`,
      [id]
    );

    if (rows.length === 0) return null;
    return this.formatEnrollmentRow(rows[0]);
  }

  /**
   * Get active enrollment for a specific student
   */
  public static async getStudentActiveEnrollment(
    studentId: number
  ): Promise<EnrollmentWithDetails | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        se.id,
        se.student_id,
        se.class_id,
        se.academic_year,
        se.enrollment_date,
        se.status,
        se.created_at,
        se.updated_at,
        s.student_number,
        s.full_name as student_name,
        u.email as student_email,
        cl.name as class_name,
        cl.division,
        cl.semester,
        cl.course_id,
        co.name as course_name,
        co.code as course_code,
        co.department_id,
        d.name as department_name,
        d.code as department_code
       FROM student_enrollments se
       JOIN students s ON se.student_id = s.id
       JOIN users u ON s.user_id = u.id
       JOIN classes cl ON se.class_id = cl.id
       JOIN courses co ON cl.course_id = co.id
       JOIN departments d ON co.department_id = d.id
       WHERE se.student_id = ? AND se.status = 'active'
       LIMIT 1`,
      [studentId]
    );

    if (rows.length === 0) return null;
    return this.formatEnrollmentRow(rows[0]);
  }

  /**
   * Get all enrollment history for a specific student
   */
  public static async getStudentEnrollmentHistory(
    studentId: number
  ): Promise<EnrollmentWithDetails[]> {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        se.id,
        se.student_id,
        se.class_id,
        se.academic_year,
        se.enrollment_date,
        se.status,
        se.created_at,
        se.updated_at,
        s.student_number,
        s.full_name as student_name,
        u.email as student_email,
        cl.name as class_name,
        cl.division,
        cl.semester,
        cl.course_id,
        co.name as course_name,
        co.code as course_code,
        co.department_id,
        d.name as department_name,
        d.code as department_code
       FROM student_enrollments se
       JOIN students s ON se.student_id = s.id
       JOIN users u ON s.user_id = u.id
       JOIN classes cl ON se.class_id = cl.id
       JOIN courses co ON cl.course_id = co.id
       JOIN departments d ON co.department_id = d.id
       WHERE se.student_id = ?
       ORDER BY se.id DESC`,
      [studentId]
    );

    return rows.map((row) => this.formatEnrollmentRow(row));
  }

  /**
   * Create a new student enrollment
   */
  public static async createEnrollment(
    dto: CreateEnrollmentDTO
  ): Promise<EnrollmentWithDetails> {
    const studentId = Number(dto.studentId ?? dto.student_id);
    const classId = Number(dto.classId ?? dto.class_id);
    const academicYear = (dto.academicYear ?? dto.academic_year ?? '').trim();
    const enrollmentDate = (dto.enrollmentDate ?? dto.enrollment_date ?? '').trim();
    const status: EnrollmentStatus = dto.status || 'active';

    // 1. Verify student exists and is active
    const [studentRows] = await pool.query<RowDataPacket[]>(
      'SELECT id, status FROM students WHERE id = ? LIMIT 1',
      [studentId]
    );
    if (studentRows.length === 0) {
      const error: any = new Error('Student not found');
      error.statusCode = 404;
      throw error;
    }
    if (studentRows[0].status !== 'active') {
      const error: any = new Error('Cannot enroll an inactive student');
      error.statusCode = 400;
      throw error;
    }

    // 2. Verify class exists and is active
    const [classRows] = await pool.query<RowDataPacket[]>(
      'SELECT id, course_id, status FROM classes WHERE id = ? LIMIT 1',
      [classId]
    );
    if (classRows.length === 0) {
      const error: any = new Error('Class not found');
      error.statusCode = 404;
      throw error;
    }
    if (classRows[0].status !== 'active') {
      const error: any = new Error('Cannot enroll into an inactive class');
      error.statusCode = 400;
      throw error;
    }

    // 3. Verify course exists and is active
    const [courseRows] = await pool.query<RowDataPacket[]>(
      'SELECT id, status FROM courses WHERE id = ? LIMIT 1',
      [classRows[0].course_id]
    );
    if (courseRows.length === 0) {
      const error: any = new Error('Parent course not found');
      error.statusCode = 404;
      throw error;
    }
    if (courseRows[0].status !== 'active') {
      const error: any = new Error('Cannot enroll into a class belonging to an inactive course');
      error.statusCode = 400;
      throw error;
    }

    // 4. Verify single active enrollment rule
    if (status === 'active') {
      const [activeRows] = await pool.query<RowDataPacket[]>(
        "SELECT id, class_id FROM student_enrollments WHERE student_id = ? AND status = 'active' LIMIT 1",
        [studentId]
      );
      if (activeRows.length > 0) {
        const error: any = new Error(
          'Student already has an active enrollment. Transfer or complete the existing enrollment before creating a new active enrollment.'
        );
        error.statusCode = 409;
        throw error;
      }
    }

    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO student_enrollments (student_id, class_id, academic_year, enrollment_date, status)
       VALUES (?, ?, ?, ?, ?)`,
      [studentId, classId, academicYear, enrollmentDate, status]
    );

    const created = await this.getEnrollmentById(result.insertId);
    if (!created) {
      throw new Error('Failed to retrieve newly created enrollment');
    }
    return created;
  }

  /**
   * Transfer a student from their current active class to a new class
   * (Marks current enrollment 'completed' and inserts a new 'active' enrollment)
   */
  public static async transferStudent(
    id: number,
    dto: TransferEnrollmentDTO
  ): Promise<EnrollmentWithDetails> {
    const existing = await this.getEnrollmentById(id);
    if (!existing) {
      const error: any = new Error('Enrollment record not found');
      error.statusCode = 404;
      throw error;
    }

    if (existing.status !== 'active') {
      const error: any = new Error(
        `Cannot transfer student with ${existing.status} enrollment. Student must have an active enrollment to transfer.`
      );
      error.statusCode = 400;
      throw error;
    }

    const targetClassId = Number(dto.classId ?? dto.class_id);
    if (!targetClassId || targetClassId <= 0) {
      const error: any = new Error('A valid target Class ID is required');
      error.statusCode = 400;
      throw error;
    }

    if (targetClassId === existing.class.id) {
      const error: any = new Error('Target class is the same as the current enrolled class');
      error.statusCode = 400;
      throw error;
    }

    // 1. Verify target class exists and is active
    const [classRows] = await pool.query<RowDataPacket[]>(
      'SELECT id, course_id, status FROM classes WHERE id = ? LIMIT 1',
      [targetClassId]
    );
    if (classRows.length === 0) {
      const error: any = new Error('Target class not found');
      error.statusCode = 404;
      throw error;
    }
    if (classRows[0].status !== 'active') {
      const error: any = new Error('Cannot transfer into an inactive class');
      error.statusCode = 400;
      throw error;
    }

    // 2. Verify target course exists and is active
    const [courseRows] = await pool.query<RowDataPacket[]>(
      'SELECT id, status FROM courses WHERE id = ? LIMIT 1',
      [classRows[0].course_id]
    );
    if (courseRows.length === 0 || courseRows[0].status !== 'active') {
      const error: any = new Error('Target class belongs to an invalid or inactive course');
      error.statusCode = 400;
      throw error;
    }

    const academicYear = (dto.academicYear ?? dto.academic_year ?? existing.academicYear).trim();
    const enrollmentDate = (dto.enrollmentDate ?? dto.enrollment_date ?? new Date().toISOString().split('T')[0]).trim();

    // 3. Execute transfer inside a transaction
    const connection = await pool.getConnection();
    try {
      await connection.beginTransaction();

      // Mark current enrollment completed
      await connection.query(
        "UPDATE student_enrollments SET status = 'completed' WHERE id = ?",
        [id]
      );

      // Create new active enrollment
      const [insertResult] = await connection.query<ResultSetHeader>(
        `INSERT INTO student_enrollments (student_id, class_id, academic_year, enrollment_date, status)
         VALUES (?, ?, ?, ?, 'active')`,
        [existing.student.id, targetClassId, academicYear, enrollmentDate]
      );

      await connection.commit();

      const newEnrollment = await this.getEnrollmentById(insertResult.insertId);
      if (!newEnrollment) {
        throw new Error('Failed to retrieve newly created transfer enrollment');
      }
      return newEnrollment;
    } catch (err) {
      await connection.rollback();
      throw err;
    } finally {
      connection.release();
    }
  }

  /**
   * Update enrollment status (active, completed, cancelled)
   */
  public static async updateEnrollmentStatus(
    id: number,
    status: EnrollmentStatus
  ): Promise<EnrollmentWithDetails> {
    const existing = await this.getEnrollmentById(id);
    if (!existing) {
      const error: any = new Error('Enrollment record not found');
      error.statusCode = 404;
      throw error;
    }

    if (existing.status === status) {
      return existing;
    }

    // If changing to 'active', check if the student already has another active enrollment
    if (status === 'active') {
      const [activeRows] = await pool.query<RowDataPacket[]>(
        "SELECT id FROM student_enrollments WHERE student_id = ? AND status = 'active' AND id != ? LIMIT 1",
        [existing.student.id, id]
      );
      if (activeRows.length > 0) {
        const error: any = new Error(
          'Student already has another active enrollment. Deactivate or complete that enrollment first.'
        );
        error.statusCode = 409;
        throw error;
      }
    }

    await pool.query('UPDATE student_enrollments SET status = ? WHERE id = ?', [status, id]);
    const updated = await this.getEnrollmentById(id);
    return updated!;
  }
}
