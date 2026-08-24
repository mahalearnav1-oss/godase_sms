import { RowDataPacket, ResultSetHeader, PoolConnection } from 'mysql2/promise';
import { pool } from '../config/database.js';
import {
  StudentMark,
  StudentMarkRow,
  CreateMarkInput,
  BulkMarkInput,
  UpdateMarkInput,
  MarkFilters,
} from '../models/mark.model.js';
import { calculateGrade, determineSubjectStatus } from '../utils/grading.js';

export class MarksService {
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
   * Helper: Get Student profile ID from User ID
   */
  private static async getStudentIdByUserId(userId: number): Promise<number | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM students WHERE user_id = ? AND status = "active" LIMIT 1',
      [userId]
    );
    return rows.length > 0 ? rows[0].id : null;
  }

  /**
   * Helper: Verify Teacher assignment to class & subject
   */
  private static async verifyTeacherAssignment(
    userId: number,
    classId: number,
    subjectId: number
  ): Promise<boolean> {
    const teacherId = await this.getTeacherIdByUserId(userId);
    if (!teacherId) return false;

    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT id FROM teacher_subjects 
       WHERE teacher_id = ? AND class_id = ? AND subject_id = ? 
       LIMIT 1`,
      [teacherId, classId, subjectId]
    );
    return rows.length > 0;
  }

  /**
   * List student marks with RBAC
   */
  static async getMarks(
    filters: MarkFilters = {},
    userRole: string = 'admin',
    userId?: number
  ): Promise<{ marks: StudentMark[]; count: number }> {
    const conditions: string[] = [];
    const params: any[] = [];

    // RBAC: Student can ONLY view their own marks for published/completed exams
    if (userRole === 'student') {
      if (!userId) throw new Error('Unauthorized');
      const studentId = await this.getStudentIdByUserId(userId);
      if (!studentId) return { marks: [], count: 0 };

      conditions.push('sm.student_id = ?');
      params.push(studentId);
      conditions.push('e.status IN ("published", "completed")');
    } else if (userRole === 'teacher') {
      // RBAC: Teacher can ONLY view marks for classes & subjects they teach
      if (!userId) throw new Error('Unauthorized');
      const teacherId = await this.getTeacherIdByUserId(userId);
      if (!teacherId) return { marks: [], count: 0 };

      conditions.push(
        `EXISTS (
          SELECT 1 FROM teacher_subjects ts 
          WHERE ts.teacher_id = ? AND ts.class_id = e.class_id AND ts.subject_id = sm.subject_id
        )`
      );
      params.push(teacherId);
    }

    if (filters.examId) {
      conditions.push('sm.exam_id = ?');
      params.push(filters.examId);
    }

    if (filters.studentId) {
      conditions.push('sm.student_id = ?');
      params.push(filters.studentId);
    }

    if (filters.subjectId) {
      conditions.push('sm.subject_id = ?');
      params.push(filters.subjectId);
    }

    if (filters.classId) {
      conditions.push('e.class_id = ?');
      params.push(filters.classId);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const selectSql = `
      SELECT 
        sm.id,
        sm.exam_id,
        sm.student_id,
        sm.subject_id,
        sm.marks_obtained,
        sm.remarks,
        sm.entered_by,
        sm.created_at,
        sm.updated_at,
        s.full_name as student_name,
        s.student_number,
        sub.name as subject_name,
        sub.code as subject_code,
        e.name as exam_name,
        es.max_marks,
        es.passing_marks,
        u.username as entered_by_name
      FROM student_marks sm
      INNER JOIN students s ON s.id = sm.student_id
      INNER JOIN subjects sub ON sub.id = sm.subject_id
      INNER JOIN exams e ON e.id = sm.exam_id
      INNER JOIN exam_subjects es ON es.exam_id = sm.exam_id AND es.subject_id = sm.subject_id
      INNER JOIN users u ON u.id = sm.entered_by
      ${whereClause}
      ORDER BY s.student_number ASC, sub.code ASC
    `;

    const [rows] = await pool.query<StudentMarkRow[]>(selectSql, params);

    const marks: StudentMark[] = rows.map((r) => {
      const marksObtained = Number(r.marks_obtained);
      const maxMarks = Number(r.max_marks || 100);
      const passingMarks = Number(r.passing_marks || 40);
      const percentage = maxMarks > 0 ? (marksObtained / maxMarks) * 100 : 0;

      return {
        id: r.id,
        exam_id: r.exam_id,
        student_id: r.student_id,
        subject_id: r.subject_id,
        marks_obtained: marksObtained,
        remarks: r.remarks,
        entered_by: r.entered_by,
        student_name: r.student_name,
        student_number: r.student_number,
        subject_name: r.subject_name,
        subject_code: r.subject_code,
        exam_name: r.exam_name,
        max_marks: maxMarks,
        passing_marks: passingMarks,
        grade: calculateGrade(percentage),
        status: determineSubjectStatus(marksObtained, passingMarks),
        entered_by_name: r.entered_by_name,
        created_at: r.created_at,
        updated_at: r.updated_at,
      };
    });

    return { marks, count: marks.length };
  }

  /**
   * Get single mark by ID
   */
  static async getMarkById(
    id: number,
    userRole: string = 'admin',
    userId?: number
  ): Promise<StudentMark> {
    const selectSql = `
      SELECT 
        sm.id,
        sm.exam_id,
        sm.student_id,
        sm.subject_id,
        sm.marks_obtained,
        sm.remarks,
        sm.entered_by,
        sm.created_at,
        sm.updated_at,
        s.full_name as student_name,
        s.student_number,
        sub.name as subject_name,
        sub.code as subject_code,
        e.name as exam_name,
        e.class_id,
        e.status as exam_status,
        es.max_marks,
        es.passing_marks,
        u.username as entered_by_name
      FROM student_marks sm
      INNER JOIN students s ON s.id = sm.student_id
      INNER JOIN subjects sub ON sub.id = sm.subject_id
      INNER JOIN exams e ON e.id = sm.exam_id
      INNER JOIN exam_subjects es ON es.exam_id = sm.exam_id AND es.subject_id = sm.subject_id
      INNER JOIN users u ON u.id = sm.entered_by
      WHERE sm.id = ?
      LIMIT 1
    `;

    const [rows] = await pool.query<RowDataPacket[]>(selectSql, [id]);
    if (rows.length === 0) {
      const error: any = new Error('Student mark record not found');
      error.statusCode = 404;
      throw error;
    }

    const r = rows[0];

    // RBAC validation
    if (userRole === 'student') {
      const studentId = await this.getStudentIdByUserId(userId!);
      if (r.student_id !== studentId || r.exam_status === 'draft') {
        const error: any = new Error('Access denied to this marks record');
        error.statusCode = 403;
        throw error;
      }
    } else if (userRole === 'teacher') {
      const isAssigned = await this.verifyTeacherAssignment(userId!, r.class_id, r.subject_id);
      if (!isAssigned) {
        const error: any = new Error('Access denied: You are not assigned to this class and subject');
        error.statusCode = 403;
        throw error;
      }
    }

    const marksObtained = Number(r.marks_obtained);
    const maxMarks = Number(r.max_marks || 100);
    const passingMarks = Number(r.passing_marks || 40);
    const percentage = maxMarks > 0 ? (marksObtained / maxMarks) * 100 : 0;

    return {
      id: r.id,
      exam_id: r.exam_id,
      student_id: r.student_id,
      subject_id: r.subject_id,
      marks_obtained: marksObtained,
      remarks: r.remarks,
      entered_by: r.entered_by,
      student_name: r.student_name,
      student_number: r.student_number,
      subject_name: r.subject_name,
      subject_code: r.subject_code,
      exam_name: r.exam_name,
      max_marks: maxMarks,
      passing_marks: passingMarks,
      grade: calculateGrade(percentage),
      status: determineSubjectStatus(marksObtained, passingMarks),
      entered_by_name: r.entered_by_name,
      created_at: r.created_at,
      updated_at: r.updated_at,
    };
  }

  /**
   * Create single student mark
   */
  static async createMark(
    input: CreateMarkInput,
    enteredBy: number,
    userRole: string = 'admin'
  ): Promise<StudentMark> {
    // 1. Verify exam exists
    const [examRows] = await pool.query<RowDataPacket[]>(
      'SELECT id, class_id, status FROM exams WHERE id = ? LIMIT 1',
      [input.examId]
    );
    if (examRows.length === 0) {
      const error: any = new Error('Exam does not exist');
      error.statusCode = 404;
      throw error;
    }
    const exam = examRows[0];

    // 2. Verify subject belongs to exam
    const [esRows] = await pool.query<RowDataPacket[]>(
      'SELECT max_marks, passing_marks FROM exam_subjects WHERE exam_id = ? AND subject_id = ? LIMIT 1',
      [input.examId, input.subjectId]
    );
    if (esRows.length === 0) {
      const error: any = new Error('Subject is not included in this examination');
      error.statusCode = 400;
      throw error;
    }
    const maxMarks = Number(esRows[0].max_marks);

    // 3. Verify marks range
    if (Number(input.marksObtained) > maxMarks) {
      const error: any = new Error(
        `Marks obtained (${input.marksObtained}) cannot exceed maximum marks (${maxMarks}) for this subject`
      );
      error.statusCode = 400;
      throw error;
    }

    // 4. Verify student is active and enrolled in exam's class
    const [enrollRows] = await pool.query<RowDataPacket[]>(
      `SELECT se.id 
       FROM students s
       INNER JOIN student_enrollments se ON se.student_id = s.id AND se.status = 'active'
       WHERE s.id = ? AND s.status = 'active' AND se.class_id = ?
       LIMIT 1`,
      [input.studentId, exam.class_id]
    );
    if (enrollRows.length === 0) {
      const error: any = new Error(
        'Student is not actively enrolled in the class assigned to this examination'
      );
      error.statusCode = 400;
      throw error;
    }

    // 5. Verify teacher assignment if entered by teacher
    if (userRole === 'teacher') {
      const isAssigned = await this.verifyTeacherAssignment(enteredBy, exam.class_id, input.subjectId);
      if (!isAssigned) {
        const error: any = new Error(
          'Access denied: You are only permitted to enter marks for subjects and classes assigned to you'
        );
        error.statusCode = 403;
        throw error;
      }
    }

    // 6. Check duplicate mark
    const [existingMark] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM student_marks WHERE exam_id = ? AND student_id = ? AND subject_id = ? LIMIT 1',
      [input.examId, input.studentId, input.subjectId]
    );
    if (existingMark.length > 0) {
      const error: any = new Error(
        'Marks record already exists for this student, exam, and subject. Please update the existing record.'
      );
      error.statusCode = 409;
      throw error;
    }

    // 7. Insert marks record
    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO student_marks (exam_id, student_id, subject_id, marks_obtained, remarks, entered_by)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [
        input.examId,
        input.studentId,
        input.subjectId,
        input.marksObtained,
        input.remarks || null,
        enteredBy,
      ]
    );

    return this.getMarkById(result.insertId, 'admin');
  }

  /**
   * Bulk Marks Entry in MySQL Transaction
   */
  static async createBulkMarks(
    input: BulkMarkInput,
    enteredBy: number,
    userRole: string = 'admin'
  ): Promise<{ message: string; count: number }> {
    // 1. Verify exam exists
    const [examRows] = await pool.query<RowDataPacket[]>(
      'SELECT id, class_id FROM exams WHERE id = ? LIMIT 1',
      [input.examId]
    );
    if (examRows.length === 0) {
      const error: any = new Error('Exam does not exist');
      error.statusCode = 404;
      throw error;
    }
    const exam = examRows[0];

    // 2. Verify subject belongs to exam
    const [esRows] = await pool.query<RowDataPacket[]>(
      'SELECT max_marks, passing_marks FROM exam_subjects WHERE exam_id = ? AND subject_id = ? LIMIT 1',
      [input.examId, input.subjectId]
    );
    if (esRows.length === 0) {
      const error: any = new Error('Subject is not included in this examination');
      error.statusCode = 400;
      throw error;
    }
    const maxMarks = Number(esRows[0].max_marks);

    // 3. Teacher authorization check
    if (userRole === 'teacher') {
      const isAssigned = await this.verifyTeacherAssignment(enteredBy, exam.class_id, input.subjectId);
      if (!isAssigned) {
        const error: any = new Error(
          'Access denied: You are only permitted to enter marks for subjects and classes assigned to you'
        );
        error.statusCode = 403;
        throw error;
      }
    }

    // 4. Validate every student in batch
    for (const record of input.records) {
      if (Number(record.marksObtained) > maxMarks) {
        const error: any = new Error(
          `Marks obtained (${record.marksObtained}) for student ID ${record.studentId} cannot exceed maximum marks (${maxMarks})`
        );
        error.statusCode = 400;
        throw error;
      }

      const [enrollRows] = await pool.query<RowDataPacket[]>(
        `SELECT se.id 
         FROM students s
         INNER JOIN student_enrollments se ON se.student_id = s.id AND se.status = 'active'
         WHERE s.id = ? AND s.status = 'active' AND se.class_id = ?
         LIMIT 1`,
        [record.studentId, exam.class_id]
      );
      if (enrollRows.length === 0) {
        const error: any = new Error(
          `Student ID ${record.studentId} is not actively enrolled in class assigned to this exam`
        );
        error.statusCode = 400;
        throw error;
      }
    }

    // 5. Execute MySQL Transaction with upsert
    let connection: PoolConnection | null = null;
    try {
      connection = await pool.getConnection();
      await connection.beginTransaction();

      for (const record of input.records) {
        await connection.query(
          `INSERT INTO student_marks (exam_id, student_id, subject_id, marks_obtained, remarks, entered_by)
           VALUES (?, ?, ?, ?, ?, ?)
           ON DUPLICATE KEY UPDATE
             marks_obtained = VALUES(marks_obtained),
             remarks = VALUES(remarks),
             entered_by = VALUES(entered_by),
             updated_at = CURRENT_TIMESTAMP`,
          [
            input.examId,
            record.studentId,
            input.subjectId,
            record.marksObtained,
            record.remarks || null,
            enteredBy,
          ]
        );
      }

      await connection.commit();
      return {
        message: `Successfully saved marks for ${input.records.length} student(s)`,
        count: input.records.length,
      };
    } catch (error: any) {
      if (connection) await connection.rollback();
      throw error;
    } finally {
      if (connection) connection.release();
    }
  }

  /**
   * Update student mark record
   */
  static async updateMark(
    id: number,
    input: UpdateMarkInput,
    modifiedBy: number,
    userRole: string = 'admin'
  ): Promise<StudentMark> {
    const existing = await this.getMarkById(id, 'admin');

    // 1. Verify marks range
    if (existing.max_marks && Number(input.marksObtained) > existing.max_marks) {
      const error: any = new Error(
        `Marks obtained (${input.marksObtained}) cannot exceed maximum marks (${existing.max_marks})`
      );
      error.statusCode = 400;
      throw error;
    }

    // 2. Teacher authorization check
    if (userRole === 'teacher') {
      const [examRows] = await pool.query<RowDataPacket[]>(
        'SELECT class_id FROM exams WHERE id = ? LIMIT 1',
        [existing.exam_id]
      );
      const isAssigned = await this.verifyTeacherAssignment(
        modifiedBy,
        examRows[0].class_id,
        existing.subject_id
      );
      if (!isAssigned) {
        const error: any = new Error(
          'Access denied: You are not authorized to edit marks for this class and subject'
        );
        error.statusCode = 403;
        throw error;
      }
    }

    await pool.query(
      `UPDATE student_marks 
       SET marks_obtained = ?, remarks = ?, entered_by = ?, updated_at = CURRENT_TIMESTAMP
       WHERE id = ?`,
      [input.marksObtained, input.remarks || null, modifiedBy, id]
    );

    return this.getMarkById(id, 'admin');
  }
}

export default MarksService;
