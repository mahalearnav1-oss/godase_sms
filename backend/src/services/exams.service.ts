import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { pool } from '../config/database.js';
import {
  Exam,
  ExamRow,
  ExamSubject,
  ExamSubjectRow,
  CreateExamInput,
  UpdateExamInput,
  UpdateExamStatusInput,
  AddExamSubjectInput,
  UpdateExamSubjectInput,
  ExamFilters,
  PaginatedExams,
  ExamStatus,
} from '../models/exam.model.js';

export class ExamsService {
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
   * List exams with RBAC and multi-field filtering
   */
  static async getExams(
    filters: ExamFilters = {},
    userRole: string = 'admin',
    userId?: number
  ): Promise<PaginatedExams> {
    const page = Math.max(1, filters.page || 1);
    const limit = Math.max(1, Math.min(100, filters.limit || 10));
    const offset = (page - 1) * limit;

    const conditions: string[] = [];
    const params: any[] = [];

    // RBAC: Student can ONLY view published or completed exams for their enrolled class
    if (userRole === 'student') {
      if (!userId) throw new Error('Unauthorized');
      const studentClassId = await this.getStudentActiveClassIdByUserId(userId);
      if (!studentClassId) {
        return {
          exams: [],
          pagination: { page, limit, total: 0, totalPages: 0 },
        };
      }
      conditions.push('e.class_id = ?');
      params.push(studentClassId);
      conditions.push('e.status IN ("published", "completed")');
    } else if (userRole === 'teacher') {
      // RBAC: Teacher can ONLY view exams for classes where they teach
      if (!userId) throw new Error('Unauthorized');
      const teacherId = await this.getTeacherIdByUserId(userId);
      if (!teacherId) {
        return {
          exams: [],
          pagination: { page, limit, total: 0, totalPages: 0 },
        };
      }
      conditions.push(
        `e.class_id IN (
          SELECT DISTINCT class_id FROM teacher_subjects WHERE teacher_id = ?
        )`
      );
      params.push(teacherId);
    }

    // Additional query filters
    if (filters.classId) {
      conditions.push('e.class_id = ?');
      params.push(filters.classId);
    }

    if (filters.academicYear) {
      conditions.push('e.academic_year = ?');
      params.push(filters.academicYear);
    }

    if (filters.examType) {
      conditions.push('e.exam_type = ?');
      params.push(filters.examType);
    }

    if (filters.status) {
      conditions.push('e.status = ?');
      params.push(filters.status);
    }

    if (filters.search) {
      conditions.push('(e.name LIKE ? OR c.name LIKE ?)');
      const term = `%${filters.search.trim()}%`;
      params.push(term, term);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Count total matching records
    const countSql = `
      SELECT COUNT(DISTINCT e.id) as total
      FROM exams e
      INNER JOIN classes c ON c.id = e.class_id
      ${whereClause}
    `;
    const [countRows] = await pool.query<RowDataPacket[]>(countSql, params);
    const total = countRows[0]?.total || 0;
    const totalPages = Math.ceil(total / limit);

    // Fetch paginated exams with joined class and course details
    const selectSql = `
      SELECT 
        e.id,
        e.name,
        e.academic_year,
        e.class_id,
        e.exam_type,
        DATE_FORMAT(e.start_date, '%Y-%m-%d') as start_date,
        DATE_FORMAT(e.end_date, '%Y-%m-%d') as end_date,
        e.status,
        e.created_at,
        e.updated_at,
        c.name as class_name,
        c.division,
        c.semester,
        co.name as course_name,
        co.code as course_code,
        d.name as department_name,
        (SELECT COUNT(*) FROM exam_subjects es WHERE es.exam_id = e.id) as subjects_count
      FROM exams e
      INNER JOIN classes c ON c.id = e.class_id
      INNER JOIN courses co ON co.id = c.course_id
      INNER JOIN departments d ON d.id = co.department_id
      ${whereClause}
      ORDER BY e.start_date DESC, e.id DESC
      LIMIT ? OFFSET ?
    `;

    const [rows] = await pool.query<ExamRow[]>(selectSql, [...params, limit, offset]);

    const exams: Exam[] = rows.map((r) => ({
      id: r.id,
      name: r.name,
      academic_year: r.academic_year,
      class_id: r.class_id,
      exam_type: r.exam_type,
      start_date: r.start_date,
      end_date: r.end_date,
      status: r.status,
      subjects_count: Number(r.subjects_count || 0),
      class: {
        id: r.class_id,
        name: r.class_name || '',
        division: r.division || '',
        semester: r.semester || 1,
        courseName: r.course_name,
        courseCode: r.course_code,
        departmentName: r.department_name,
      },
      created_at: r.created_at,
      updated_at: r.updated_at,
    }));

    return {
      exams,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  /**
   * Get single exam by ID with RBAC check
   */
  static async getExamById(
    id: number,
    userRole: string = 'admin',
    userId?: number
  ): Promise<Exam> {
    const selectSql = `
      SELECT 
        e.id,
        e.name,
        e.academic_year,
        e.class_id,
        e.exam_type,
        DATE_FORMAT(e.start_date, '%Y-%m-%d') as start_date,
        DATE_FORMAT(e.end_date, '%Y-%m-%d') as end_date,
        e.status,
        e.created_at,
        e.updated_at,
        c.name as class_name,
        c.division,
        c.semester,
        co.name as course_name,
        co.code as course_code,
        d.name as department_name,
        (SELECT COUNT(*) FROM exam_subjects es WHERE es.exam_id = e.id) as subjects_count
      FROM exams e
      INNER JOIN classes c ON c.id = e.class_id
      INNER JOIN courses co ON co.id = c.course_id
      INNER JOIN departments d ON d.id = co.department_id
      WHERE e.id = ?
      LIMIT 1
    `;

    const [rows] = await pool.query<ExamRow[]>(selectSql, [id]);
    if (rows.length === 0) {
      const error: any = new Error('Exam not found');
      error.statusCode = 404;
      throw error;
    }

    const r = rows[0];

    // RBAC validation
    if (userRole === 'student') {
      if (r.status === 'draft') {
        const error: any = new Error('Access denied: Exam is not published');
        error.statusCode = 403;
        throw error;
      }
      const studentClassId = await this.getStudentActiveClassIdByUserId(userId!);
      if (studentClassId !== r.class_id) {
        const error: any = new Error('Access denied: Exam belongs to another class');
        error.statusCode = 403;
        throw error;
      }
    } else if (userRole === 'teacher') {
      const teacherId = await this.getTeacherIdByUserId(userId!);
      const [assignedRows] = await pool.query<RowDataPacket[]>(
        'SELECT id FROM teacher_subjects WHERE teacher_id = ? AND class_id = ? LIMIT 1',
        [teacherId, r.class_id]
      );
      if (assignedRows.length === 0) {
        const error: any = new Error('Access denied: You are not assigned to this class');
        error.statusCode = 403;
        throw error;
      }
    }

    return {
      id: r.id,
      name: r.name,
      academic_year: r.academic_year,
      class_id: r.class_id,
      exam_type: r.exam_type,
      start_date: r.start_date,
      end_date: r.end_date,
      status: r.status,
      subjects_count: Number(r.subjects_count || 0),
      class: {
        id: r.class_id,
        name: r.class_name || '',
        division: r.division || '',
        semester: r.semester || 1,
        courseName: r.course_name,
        courseCode: r.course_code,
        departmentName: r.department_name,
      },
      created_at: r.created_at,
      updated_at: r.updated_at,
    };
  }

  /**
   * Create new exam (Admin only)
   */
  static async createExam(input: CreateExamInput): Promise<Exam> {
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
      const error: any = new Error('Cannot create exam for an inactive class');
      error.statusCode = 400;
      throw error;
    }

    // 2. Insert exam record
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO exams (name, academic_year, class_id, exam_type, start_date, end_date, status)
       VALUES (?, ?, ?, ?, ?, ?, 'draft')`,
      [
        input.name.trim(),
        input.academicYear.trim(),
        input.classId,
        input.examType,
        input.startDate,
        input.endDate,
      ]
    );

    return this.getExamById(result.insertId, 'admin');
  }

  /**
   * Update exam (Admin only)
   */
  static async updateExam(id: number, input: UpdateExamInput): Promise<Exam> {
    const existing = await this.getExamById(id, 'admin');

    const updates: string[] = [];
    const params: any[] = [];

    if (input.name !== undefined) {
      updates.push('name = ?');
      params.push(input.name.trim());
    }

    if (input.academicYear !== undefined) {
      updates.push('academic_year = ?');
      params.push(input.academicYear.trim());
    }

    if (input.examType !== undefined) {
      updates.push('exam_type = ?');
      params.push(input.examType);
    }

    if (input.startDate !== undefined) {
      updates.push('start_date = ?');
      params.push(input.startDate);
    }

    if (input.endDate !== undefined) {
      updates.push('end_date = ?');
      params.push(input.endDate);
    }

    if (updates.length > 0) {
      params.push(id);
      await pool.query(`UPDATE exams SET ${updates.join(', ')} WHERE id = ?`, params);
    }

    return this.getExamById(id, 'admin');
  }

  /**
   * Update exam status (Admin only)
   */
  static async updateExamStatus(id: number, status: ExamStatus): Promise<Exam> {
    await this.getExamById(id, 'admin');
    await pool.query('UPDATE exams SET status = ? WHERE id = ?', [status, id]);
    return this.getExamById(id, 'admin');
  }

  /**
   * Get Exam Subjects
   */
  static async getExamSubjects(
    examId: number,
    userRole: string = 'admin',
    userId?: number
  ): Promise<ExamSubject[]> {
    // Verify exam access
    await this.getExamById(examId, userRole, userId);

    const selectSql = `
      SELECT 
        es.id,
        es.exam_id,
        es.subject_id,
        es.max_marks,
        es.passing_marks,
        es.created_at,
        es.updated_at,
        s.name as subject_name,
        s.code as subject_code,
        s.credits
      FROM exam_subjects es
      INNER JOIN subjects s ON s.id = es.subject_id
      WHERE es.exam_id = ?
      ORDER BY s.code ASC, s.name ASC
    `;

    const [rows] = await pool.query<ExamSubjectRow[]>(selectSql, [examId]);

    return rows.map((r) => ({
      id: r.id,
      exam_id: r.exam_id,
      subject_id: r.subject_id,
      subject_name: r.subject_name || '',
      subject_code: r.subject_code || '',
      credits: r.credits || 0,
      max_marks: Number(r.max_marks),
      passing_marks: Number(r.passing_marks),
      created_at: r.created_at,
      updated_at: r.updated_at,
    }));
  }

  /**
   * Add subject to exam (Admin only)
   */
  static async addExamSubject(examId: number, input: AddExamSubjectInput): Promise<ExamSubject> {
    const exam = await this.getExamById(examId, 'admin');

    // 1. Verify subject exists and is active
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
      const error: any = new Error('Cannot add an inactive subject to an exam');
      error.statusCode = 400;
      throw error;
    }

    // 2. Check duplicate subject in exam
    const [existing] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM exam_subjects WHERE exam_id = ? AND subject_id = ? LIMIT 1',
      [examId, input.subjectId]
    );

    if (existing.length > 0) {
      const error: any = new Error('This subject has already been added to the exam');
      error.statusCode = 409;
      throw error;
    }

    const maxMarks = input.maxMarks !== undefined ? Number(input.maxMarks) : 100;
    const passingMarks = input.passingMarks !== undefined ? Number(input.passingMarks) : 40;

    const [insertRes] = await pool.query<ResultSetHeader>(
      `INSERT INTO exam_subjects (exam_id, subject_id, max_marks, passing_marks)
       VALUES (?, ?, ?, ?)`,
      [examId, input.subjectId, maxMarks, passingMarks]
    );

    const subjects = await this.getExamSubjects(examId, 'admin');
    const created = subjects.find((s) => s.id === insertRes.insertId);
    if (!created) throw new Error('Failed to retrieve newly added exam subject');
    return created;
  }

  /**
   * Update Exam Subject marks configuration (Admin only)
   */
  static async updateExamSubject(
    examId: number,
    subjectId: number,
    input: UpdateExamSubjectInput
  ): Promise<ExamSubject> {
    await this.getExamById(examId, 'admin');

    const [existing] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM exam_subjects WHERE exam_id = ? AND subject_id = ? LIMIT 1',
      [examId, subjectId]
    );

    if (existing.length === 0) {
      const error: any = new Error('Subject is not configured for this exam');
      error.statusCode = 404;
      throw error;
    }

    await pool.query(
      `UPDATE exam_subjects 
       SET max_marks = ?, passing_marks = ?
       WHERE exam_id = ? AND subject_id = ?`,
      [input.maxMarks, input.passingMarks, examId, subjectId]
    );

    const subjects = await this.getExamSubjects(examId, 'admin');
    const updated = subjects.find((s) => s.subject_id === subjectId);
    if (!updated) throw new Error('Failed to retrieve updated exam subject');
    return updated;
  }

  /**
   * Remove subject from exam (Admin only)
   */
  static async removeExamSubject(examId: number, subjectId: number): Promise<void> {
    await this.getExamById(examId, 'admin');

    // Check if any student marks exist for this exam + subject
    const [marks] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM student_marks WHERE exam_id = ? AND subject_id = ? LIMIT 1',
      [examId, subjectId]
    );

    if (marks.length > 0) {
      const error: any = new Error(
        'Cannot remove subject from exam because student marks records already exist for this subject'
      );
      error.statusCode = 400;
      throw error;
    }

    const [res] = await pool.query<ResultSetHeader>(
      'DELETE FROM exam_subjects WHERE exam_id = ? AND subject_id = ?',
      [examId, subjectId]
    );

    if (res.affectedRows === 0) {
      const error: any = new Error('Subject is not configured for this exam');
      error.statusCode = 404;
      throw error;
    }
  }
}

export default ExamsService;
