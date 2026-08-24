import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { pool } from '../config/database.js';
import {
  TimetableSlot,
  TimetableSlotRow,
  CreateTimetableInput,
  UpdateTimetableInput,
  TimetableFilters,
  PaginatedTimetable,
} from '../models/timetable.model.js';

export class TimetableService {
  /**
   * Helper: Normalize time string to HH:MM:SS format
   */
  private static normalizeTime(timeStr: string): string {
    const parts = timeStr.trim().split(':');
    if (parts.length === 2) {
      return `${parts[0].padStart(2, '0')}:${parts[1].padStart(2, '0')}:00`;
    }
    if (parts.length === 3) {
      return `${parts[0].padStart(2, '0')}:${parts[1].padStart(2, '0')}:${parts[2].padStart(2, '0')}`;
    }
    return timeStr.trim();
  }

  /**
   * Helper: Get Teacher profile ID from User ID
   */
  private static async getTeacherIdByUserId(userId: number): Promise<number | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM teachers WHERE user_id = ? AND status = "active" LIMIT 1',
      [userId]
    );
    return rows.length > 0 ? rows[0].id : null;
  }

  /**
   * Helper: Get Student active class ID from User ID
   */
  private static async getStudentActiveClassIdByUserId(userId: number): Promise<number | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT se.class_id 
       FROM students s
       INNER JOIN student_enrollments se ON se.student_id = s.id AND se.status = 'active'
       WHERE s.user_id = ? AND s.status = 'active'
       LIMIT 1`,
      [userId]
    );
    return rows.length > 0 ? rows[0].class_id : null;
  }

  /**
   * Helper: Check for Teacher and Class Time Conflicts
   * Conflict condition: on same day_of_week and active status, (start_time < newEnd AND end_time > newStart)
   */
  private static async checkConflicts(
    dayOfWeek: string,
    startTime: string,
    endTime: string,
    classId: number,
    teacherId: number,
    excludeId?: number
  ): Promise<void> {
    const normStart = this.normalizeTime(startTime);
    const normEnd = this.normalizeTime(endTime);

    // 1. Check Class Schedule Conflict
    const classConflictSql = `
      SELECT 
        tt.id,
        tt.start_time,
        tt.end_time,
        s.name as subject_name
      FROM timetables tt
      INNER JOIN subjects s ON s.id = tt.subject_id
      WHERE tt.class_id = ? 
        AND tt.day_of_week = ? 
        AND tt.status = 'active'
        AND (tt.start_time < ? AND tt.end_time > ?)
        ${excludeId ? 'AND tt.id != ?' : ''}
      LIMIT 1
    `;

    const classConflictParams = excludeId
      ? [classId, dayOfWeek, normEnd, normStart, excludeId]
      : [classId, dayOfWeek, normEnd, normStart];

    const [classRows] = await pool.query<RowDataPacket[]>(classConflictSql, classConflictParams);

    if (classRows.length > 0) {
      const conflict = classRows[0];
      const error: any = new Error(
        `Class schedule conflict: This class already has a lecture scheduled for "${conflict.subject_name}" on ${dayOfWeek} (${conflict.start_time} - ${conflict.end_time})`
      );
      error.statusCode = 409;
      throw error;
    }

    // 2. Check Teacher Schedule Conflict
    const teacherConflictSql = `
      SELECT 
        tt.id,
        tt.start_time,
        tt.end_time,
        c.name as class_name,
        s.name as subject_name
      FROM timetables tt
      INNER JOIN classes c ON c.id = tt.class_id
      INNER JOIN subjects s ON s.id = tt.subject_id
      WHERE tt.teacher_id = ? 
        AND tt.day_of_week = ? 
        AND tt.status = 'active'
        AND (tt.start_time < ? AND tt.end_time > ?)
        ${excludeId ? 'AND tt.id != ?' : ''}
      LIMIT 1
    `;

    const teacherConflictParams = excludeId
      ? [teacherId, dayOfWeek, normEnd, normStart, excludeId]
      : [teacherId, dayOfWeek, normEnd, normStart];

    const [teacherRows] = await pool.query<RowDataPacket[]>(teacherConflictSql, teacherConflictParams);

    if (teacherRows.length > 0) {
      const conflict = teacherRows[0];
      const error: any = new Error(
        `Teacher schedule conflict: This teacher is already assigned to teach "${conflict.subject_name}" in class "${conflict.class_name}" on ${dayOfWeek} (${conflict.start_time} - ${conflict.end_time})`
      );
      error.statusCode = 409;
      throw error;
    }
  }

  /**
   * List timetable entries with multi-field filtering and RBAC
   */
  static async getTimetable(
    filters: TimetableFilters = {},
    userRole: string = 'admin',
    userId?: number
  ): Promise<PaginatedTimetable> {
    const page = Math.max(1, filters.page || 1);
    const limit = Math.max(1, Math.min(200, filters.limit || 100)); // Default large limit for weekly view
    const offset = (page - 1) * limit;

    const conditions: string[] = [];
    const params: any[] = [];

    // RBAC: Student can ONLY view timetable for their actively enrolled class
    if (userRole === 'student') {
      if (!userId) throw new Error('Unauthorized');
      const studentClassId = await this.getStudentActiveClassIdByUserId(userId);
      if (!studentClassId) {
        return {
          timetable: [],
          pagination: { page, limit, total: 0, totalPages: 0 },
        };
      }
      conditions.push('tt.class_id = ?');
      params.push(studentClassId);
      conditions.push('tt.status = "active"');
    } else if (userRole === 'teacher') {
      // RBAC: Teacher can ONLY view timetable for lectures they teach
      if (!userId) throw new Error('Unauthorized');
      const teacherId = await this.getTeacherIdByUserId(userId);
      if (!teacherId) {
        return {
          timetable: [],
          pagination: { page, limit, total: 0, totalPages: 0 },
        };
      }
      conditions.push('tt.teacher_id = ?');
      params.push(teacherId);
      conditions.push('tt.status = "active"');
    }

    if (filters.classId) {
      conditions.push('tt.class_id = ?');
      params.push(filters.classId);
    }

    if (filters.teacherId) {
      conditions.push('tt.teacher_id = ?');
      params.push(filters.teacherId);
    }

    if (filters.subjectId) {
      conditions.push('tt.subject_id = ?');
      params.push(filters.subjectId);
    }

    if (filters.day) {
      conditions.push('tt.day_of_week = ?');
      params.push(filters.day);
    }

    if (filters.status) {
      conditions.push('tt.status = ?');
      params.push(filters.status);
    }

    if (filters.search) {
      conditions.push('(c.name LIKE ? OR s.name LIKE ? OR t.full_name LIKE ? OR tt.room LIKE ?)');
      const term = `%${filters.search.trim()}%`;
      params.push(term, term, term, term);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const countSql = `
      SELECT COUNT(DISTINCT tt.id) as total
      FROM timetables tt
      INNER JOIN classes c ON c.id = tt.class_id
      INNER JOIN subjects s ON s.id = tt.subject_id
      INNER JOIN teachers t ON t.id = tt.teacher_id
      ${whereClause}
    `;

    const [countRows] = await pool.query<RowDataPacket[]>(countSql, params);
    const total = countRows[0]?.total || 0;
    const totalPages = Math.ceil(total / limit);

    const selectSql = `
      SELECT 
        tt.id,
        tt.class_id,
        tt.subject_id,
        tt.teacher_id,
        tt.day_of_week,
        TIME_FORMAT(tt.start_time, '%H:%i') as start_time,
        TIME_FORMAT(tt.end_time, '%H:%i') as end_time,
        tt.room,
        tt.status,
        tt.created_at,
        tt.updated_at,
        c.name as class_name,
        c.division,
        c.semester,
        co.name as course_name,
        co.code as course_code,
        s.name as subject_name,
        s.code as subject_code,
        s.credits,
        s.subject_type,
        t.employee_number,
        t.full_name as teacher_name,
        t.specialization
      FROM timetables tt
      INNER JOIN classes c ON c.id = tt.class_id
      INNER JOIN courses co ON co.id = c.course_id
      INNER JOIN subjects s ON s.id = tt.subject_id
      INNER JOIN teachers t ON t.id = tt.teacher_id
      ${whereClause}
      ORDER BY 
        FIELD(tt.day_of_week, 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'),
        tt.start_time ASC
      LIMIT ? OFFSET ?
    `;

    const [rows] = await pool.query<TimetableSlotRow[]>(selectSql, [...params, limit, offset]);

    const timetable: TimetableSlot[] = rows.map((r) => ({
      id: r.id,
      class_id: r.class_id,
      subject_id: r.subject_id,
      teacher_id: r.teacher_id,
      day_of_week: r.day_of_week,
      start_time: r.start_time,
      end_time: r.end_time,
      room: r.room,
      status: r.status,
      class: {
        id: r.class_id,
        name: r.class_name || '',
        division: r.division || '',
        semester: r.semester || 1,
        courseName: r.course_name,
        courseCode: r.course_code,
      },
      subject: {
        id: r.subject_id,
        name: r.subject_name || '',
        code: r.subject_code || '',
        credits: r.credits || 0,
        subjectType: r.subject_type || 'theory',
      },
      teacher: {
        id: r.teacher_id,
        employeeNumber: r.employee_number || '',
        fullName: r.teacher_name || '',
        specialization: r.specialization,
      },
      created_at: r.created_at,
      updated_at: r.updated_at,
    }));

    return {
      timetable,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  /**
   * Get single timetable entry by ID
   */
  static async getTimetableById(
    id: number,
    userRole: string = 'admin',
    userId?: number
  ): Promise<TimetableSlot> {
    const selectSql = `
      SELECT 
        tt.id,
        tt.class_id,
        tt.subject_id,
        tt.teacher_id,
        tt.day_of_week,
        TIME_FORMAT(tt.start_time, '%H:%i') as start_time,
        TIME_FORMAT(tt.end_time, '%H:%i') as end_time,
        tt.room,
        tt.status,
        tt.created_at,
        tt.updated_at,
        c.name as class_name,
        c.division,
        c.semester,
        co.name as course_name,
        co.code as course_code,
        s.name as subject_name,
        s.code as subject_code,
        s.credits,
        s.subject_type,
        t.employee_number,
        t.full_name as teacher_name,
        t.specialization
      FROM timetables tt
      INNER JOIN classes c ON c.id = tt.class_id
      INNER JOIN courses co ON co.id = c.course_id
      INNER JOIN subjects s ON s.id = tt.subject_id
      INNER JOIN teachers t ON t.id = tt.teacher_id
      WHERE tt.id = ?
      LIMIT 1
    `;

    const [rows] = await pool.query<TimetableSlotRow[]>(selectSql, [id]);
    if (rows.length === 0) {
      const error: any = new Error('Timetable slot not found');
      error.statusCode = 404;
      throw error;
    }

    const r = rows[0];

    // RBAC checks
    if (userRole === 'student') {
      const studentClassId = await this.getStudentActiveClassIdByUserId(userId!);
      if (studentClassId !== r.class_id || r.status !== 'active') {
        const error: any = new Error('Access denied: You can only view timetable for your enrolled class');
        error.statusCode = 403;
        throw error;
      }
    } else if (userRole === 'teacher') {
      const teacherId = await this.getTeacherIdByUserId(userId!);
      if (teacherId !== r.teacher_id || r.status !== 'active') {
        const error: any = new Error('Access denied: You can only view your own timetable slots');
        error.statusCode = 403;
        throw error;
      }
    }

    return {
      id: r.id,
      class_id: r.class_id,
      subject_id: r.subject_id,
      teacher_id: r.teacher_id,
      day_of_week: r.day_of_week,
      start_time: r.start_time,
      end_time: r.end_time,
      room: r.room,
      status: r.status,
      class: {
        id: r.class_id,
        name: r.class_name || '',
        division: r.division || '',
        semester: r.semester || 1,
        courseName: r.course_name,
        courseCode: r.course_code,
      },
      subject: {
        id: r.subject_id,
        name: r.subject_name || '',
        code: r.subject_code || '',
        credits: r.credits || 0,
        subjectType: r.subject_type || 'theory',
      },
      teacher: {
        id: r.teacher_id,
        employeeNumber: r.employee_number || '',
        fullName: r.teacher_name || '',
        specialization: r.specialization,
      },
      created_at: r.created_at,
      updated_at: r.updated_at,
    };
  }

  /**
   * Create new Timetable entry (Admin only)
   */
  static async createTimetable(input: CreateTimetableInput): Promise<TimetableSlot> {
    const normStart = this.normalizeTime(input.startTime);
    const normEnd = this.normalizeTime(input.endTime);

    // 1. Verify class exists and is active
    const [classRows] = await pool.query<RowDataPacket[]>(
      'SELECT id, status FROM classes WHERE id = ? LIMIT 1',
      [input.classId]
    );
    if (classRows.length === 0) {
      const error: any = new Error('Class does not exist');
      error.statusCode = 404;
      throw error;
    }
    if (classRows[0].status !== 'active') {
      const error: any = new Error('Cannot schedule timetable for an inactive class');
      error.statusCode = 400;
      throw error;
    }

    // 2. Verify subject exists and is active
    const [subRows] = await pool.query<RowDataPacket[]>(
      'SELECT id, status FROM subjects WHERE id = ? LIMIT 1',
      [input.subjectId]
    );
    if (subRows.length === 0) {
      const error: any = new Error('Subject does not exist');
      error.statusCode = 404;
      throw error;
    }
    if (subRows[0].status !== 'active') {
      const error: any = new Error('Cannot schedule timetable for an inactive subject');
      error.statusCode = 400;
      throw error;
    }

    // 3. Verify teacher exists and is active
    const [teacherRows] = await pool.query<RowDataPacket[]>(
      'SELECT id, status FROM teachers WHERE id = ? LIMIT 1',
      [input.teacherId]
    );
    if (teacherRows.length === 0) {
      const error: any = new Error('Teacher does not exist');
      error.statusCode = 404;
      throw error;
    }
    if (teacherRows[0].status !== 'active') {
      const error: any = new Error('Cannot schedule timetable for an inactive teacher');
      error.statusCode = 400;
      throw error;
    }

    // 4. Verify teacher-subject-class assignment exists
    const [assignRows] = await pool.query<RowDataPacket[]>(
      `SELECT id FROM teacher_subjects 
       WHERE teacher_id = ? AND subject_id = ? AND class_id = ? 
       LIMIT 1`,
      [input.teacherId, input.subjectId, input.classId]
    );
    if (assignRows.length === 0) {
      const error: any = new Error(
        'Teacher is not assigned to teach this subject in this class. Please assign the teacher first in Teacher Assignments.'
      );
      error.statusCode = 400;
      throw error;
    }

    // 5. Check time conflicts
    await this.checkConflicts(input.dayOfWeek, normStart, normEnd, input.classId, input.teacherId);

    // 6. Insert slot
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO timetables (class_id, subject_id, teacher_id, day_of_week, start_time, end_time, room, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.classId,
        input.subjectId,
        input.teacherId,
        input.dayOfWeek,
        normStart,
        normEnd,
        input.room.trim(),
        input.status || 'active',
      ]
    );

    return this.getTimetableById(result.insertId, 'admin');
  }

  /**
   * Update Timetable entry (Admin only)
   */
  static async updateTimetable(id: number, input: UpdateTimetableInput): Promise<TimetableSlot> {
    const existing = await this.getTimetableById(id, 'admin');

    const classId = input.classId !== undefined ? input.classId : existing.class_id;
    const subjectId = input.subjectId !== undefined ? input.subjectId : existing.subject_id;
    const teacherId = input.teacherId !== undefined ? input.teacherId : existing.teacher_id;
    const dayOfWeek = input.dayOfWeek !== undefined ? input.dayOfWeek : existing.day_of_week;
    const startTime = input.startTime !== undefined ? this.normalizeTime(input.startTime) : this.normalizeTime(existing.start_time);
    const endTime = input.endTime !== undefined ? this.normalizeTime(input.endTime) : this.normalizeTime(existing.end_time);
    const room = input.room !== undefined ? input.room.trim() : existing.room;
    const status = input.status !== undefined ? input.status : existing.status;

    // Verify teacher assignment
    const [assignRows] = await pool.query<RowDataPacket[]>(
      `SELECT id FROM teacher_subjects 
       WHERE teacher_id = ? AND subject_id = ? AND class_id = ? 
       LIMIT 1`,
      [teacherId, subjectId, classId]
    );
    if (assignRows.length === 0) {
      const error: any = new Error(
        'Teacher is not assigned to teach this subject in this class'
      );
      error.statusCode = 400;
      throw error;
    }

    // Check time conflicts excluding current slot
    if (status === 'active') {
      await this.checkConflicts(dayOfWeek, startTime, endTime, classId, teacherId, id);
    }

    await pool.query(
      `UPDATE timetables 
       SET class_id = ?, subject_id = ?, teacher_id = ?, day_of_week = ?, start_time = ?, end_time = ?, room = ?, status = ?
       WHERE id = ?`,
      [classId, subjectId, teacherId, dayOfWeek, startTime, endTime, room, status, id]
    );

    return this.getTimetableById(id, 'admin');
  }

  /**
   * Delete Timetable entry (Admin only)
   */
  static async deleteTimetable(id: number): Promise<void> {
    await this.getTimetableById(id, 'admin');
    const [res] = await pool.query<ResultSetHeader>('DELETE FROM timetables WHERE id = ?', [id]);
    if (res.affectedRows === 0) {
      const error: any = new Error('Timetable slot not found');
      error.statusCode = 404;
      throw error;
    }
  }
}

export default TimetableService;
