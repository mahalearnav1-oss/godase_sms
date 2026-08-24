import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { pool } from '../config/database.js';
import {
  TeacherAssignmentWithDetails,
  CreateTeacherAssignmentDTO,
  TeacherAssignmentQueryOptions,
} from '../models/teacherAssignment.model.js';

export class TeacherAssignmentsService {
  /**
   * List teacher assignments with comprehensive entity details
   */
  public static async getAssignments(
    options: TeacherAssignmentQueryOptions = {}
  ): Promise<TeacherAssignmentWithDetails[]> {
    const whereClauses: string[] = [];
    const queryParams: any[] = [];

    if (options.teacher_id && Number(options.teacher_id) > 0) {
      whereClauses.push('ts.teacher_id = ?');
      queryParams.push(Number(options.teacher_id));
    }

    if (options.subject_id && Number(options.subject_id) > 0) {
      whereClauses.push('ts.subject_id = ?');
      queryParams.push(Number(options.subject_id));
    }

    if (options.class_id && Number(options.class_id) > 0) {
      whereClauses.push('ts.class_id = ?');
      queryParams.push(Number(options.class_id));
    }

    if (options.search && options.search.trim()) {
      const searchTerm = `%${options.search.trim()}%`;
      whereClauses.push(
        '(t.full_name LIKE ? OR t.employee_number LIKE ? OR sub.name LIKE ? OR sub.code LIKE ? OR cl.name LIKE ? OR co.name LIKE ?)'
      );
      queryParams.push(searchTerm, searchTerm, searchTerm, searchTerm, searchTerm, searchTerm);
    }

    const whereSql =
      whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        ts.id,
        ts.teacher_id,
        ts.subject_id,
        ts.class_id,
        ts.created_at,
        t.full_name as teacher_name,
        t.employee_number,
        u.email as teacher_email,
        sub.name as subject_name,
        sub.code as subject_code,
        sub.subject_type,
        cl.name as class_name,
        cl.academic_year,
        cl.semester,
        cl.division,
        co.name as course_name,
        co.code as course_code
       FROM teacher_subjects ts
       JOIN teachers t ON ts.teacher_id = t.id
       JOIN users u ON t.user_id = u.id
       JOIN subjects sub ON ts.subject_id = sub.id
       JOIN classes cl ON ts.class_id = cl.id
       JOIN courses co ON cl.course_id = co.id
       ${whereSql}
       ORDER BY ts.id DESC`,
      queryParams
    );

    return rows.map((row) => ({
      id: row.id,
      teacher_id: row.teacher_id,
      subject_id: row.subject_id,
      class_id: row.class_id,
      created_at: row.created_at,
      teacher_name: row.teacher_name,
      employee_number: row.employee_number,
      teacher_email: row.teacher_email,
      subject_name: row.subject_name,
      subject_code: row.subject_code,
      subject_type: row.subject_type,
      class_name: row.class_name,
      academic_year: row.academic_year,
      semester: row.semester,
      division: row.division,
      course_name: row.course_name,
      course_code: row.course_code,
    }));
  }

  /**
   * Create a new teacher-subject-class assignment
   */
  public static async createAssignment(
    dto: CreateTeacherAssignmentDTO
  ): Promise<TeacherAssignmentWithDetails> {
    const teacherId = Number(dto.teacher_id);
    const subjectId = Number(dto.subject_id);
    const classId = Number(dto.class_id);

    // 1. Verify teacher exists and is active
    const [teacherRows] = await pool.query<RowDataPacket[]>(
      'SELECT id, status FROM teachers WHERE id = ? LIMIT 1',
      [teacherId]
    );
    if (teacherRows.length === 0) {
      const error: any = new Error('Selected teacher does not exist');
      error.statusCode = 404;
      throw error;
    }
    if (teacherRows[0].status !== 'active') {
      const error: any = new Error('Cannot assign an inactive teacher');
      error.statusCode = 400;
      throw error;
    }

    // 2. Verify subject exists and is active
    const [subjectRows] = await pool.query<RowDataPacket[]>(
      'SELECT id, status FROM subjects WHERE id = ? LIMIT 1',
      [subjectId]
    );
    if (subjectRows.length === 0) {
      const error: any = new Error('Selected subject does not exist');
      error.statusCode = 404;
      throw error;
    }
    if (subjectRows[0].status !== 'active') {
      const error: any = new Error('Cannot assign an inactive subject');
      error.statusCode = 400;
      throw error;
    }

    // 3. Verify class exists and is active
    const [classRows] = await pool.query<RowDataPacket[]>(
      'SELECT id, status FROM classes WHERE id = ? LIMIT 1',
      [classId]
    );
    if (classRows.length === 0) {
      const error: any = new Error('Selected class does not exist');
      error.statusCode = 404;
      throw error;
    }
    if (classRows[0].status !== 'active') {
      const error: any = new Error('Cannot assign an inactive class');
      error.statusCode = 400;
      throw error;
    }

    // 4. Check duplicate assignment
    const [dupRows] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM teacher_subjects WHERE teacher_id = ? AND subject_id = ? AND class_id = ? LIMIT 1',
      [teacherId, subjectId, classId]
    );
    if (dupRows.length > 0) {
      const error: any = new Error('This teacher is already assigned to this subject and class');
      error.statusCode = 409;
      throw error;
    }

    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO teacher_subjects (teacher_id, subject_id, class_id) VALUES (?, ?, ?)',
      [teacherId, subjectId, classId]
    );

    const createdList = await this.getAssignments({ teacher_id: teacherId, subject_id: subjectId, class_id: classId });
    if (createdList.length === 0) {
      throw new Error('Failed to retrieve newly created assignment');
    }
    return createdList[0];
  }

  /**
   * Delete an assignment
   */
  public static async deleteAssignment(id: number): Promise<boolean> {
    const [result] = await pool.query<ResultSetHeader>(
      'DELETE FROM teacher_subjects WHERE id = ?',
      [id]
    );
    if (result.affectedRows === 0) {
      const error: any = new Error('Assignment record not found');
      error.statusCode = 404;
      throw error;
    }
    return true;
  }
}
