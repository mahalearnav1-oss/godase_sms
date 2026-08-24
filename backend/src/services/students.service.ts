import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { pool } from '../config/database.js';
import {
  StudentWithUser,
  CreateStudentDTO,
  UpdateStudentDTO,
  StudentQueryOptions,
  PaginatedStudentsResult,
} from '../models/student.model.js';
import { hashPassword } from '../utils/auth.utils.js';
import { EnrollmentsService } from './enrollments.service.js';

export class StudentsService {
  /**
   * List paginated students with search, status filtering, active enrollment info, and sorting
   */
  public static async getStudents(
    options: StudentQueryOptions
  ): Promise<PaginatedStudentsResult> {
    const page = Math.max(1, Number(options.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(options.limit) || 10));
    const offset = (page - 1) * limit;

    const whereClauses: string[] = [];
    const queryParams: any[] = [];

    // Search filter across student_number, full_name, and users.email
    if (options.search && options.search.trim()) {
      const searchTerm = `%${options.search.trim()}%`;
      whereClauses.push(
        '(s.student_number LIKE ? OR s.full_name LIKE ? OR u.email LIKE ?)'
      );
      queryParams.push(searchTerm, searchTerm, searchTerm);
    }

    // Status filter
    if (options.status && options.status.trim()) {
      whereClauses.push('s.status = ?');
      queryParams.push(options.status.trim());
    }

    const whereSql =
      whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    // Allowed sort columns
    const allowedSortColumns: Record<string, string> = {
      id: 's.id',
      student_number: 's.student_number',
      full_name: 's.full_name',
      admission_date: 's.admission_date',
      status: 's.status',
      created_at: 's.created_at',
    };

    const sortBy = options.sortBy && allowedSortColumns[options.sortBy]
      ? allowedSortColumns[options.sortBy]
      : 's.id';
    const sortOrder = options.sortOrder === 'ASC' ? 'ASC' : 'DESC';

    // 1. Get total matching count
    const [countRows] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) as total
       FROM students s
       JOIN users u ON s.user_id = u.id
       ${whereSql}`,
      queryParams
    );
    const total = Number(countRows[0]?.total) || 0;
    const totalPages = Math.ceil(total / limit);

    // 2. Fetch paginated records with active class/course information
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        s.id,
        s.user_id,
        s.student_number,
        s.full_name,
        DATE_FORMAT(s.date_of_birth, '%Y-%m-%d') as date_of_birth,
        s.gender,
        s.phone,
        s.address,
        DATE_FORMAT(s.admission_date, '%Y-%m-%d') as admission_date,
        s.status,
        s.created_at,
        s.updated_at,
        u.email,
        u.username,
        u.is_active as user_is_active,
        cl.name as active_class_name,
        co.name as active_course_name
       FROM students s
       JOIN users u ON s.user_id = u.id
       LEFT JOIN student_enrollments se ON se.student_id = s.id AND se.status = 'active'
       LEFT JOIN classes cl ON se.class_id = cl.id
       LEFT JOIN courses co ON cl.course_id = co.id
       ${whereSql}
       ORDER BY ${sortBy} ${sortOrder}
       LIMIT ? OFFSET ?`,
      [...queryParams, limit, offset]
    );

    const students: StudentWithUser[] = rows.map((row) => ({
      id: row.id,
      user_id: row.user_id,
      student_number: row.student_number,
      full_name: row.full_name,
      date_of_birth: row.date_of_birth,
      gender: row.gender,
      phone: row.phone,
      address: row.address,
      admission_date: row.admission_date,
      status: row.status,
      created_at: row.created_at,
      updated_at: row.updated_at,
      email: row.email,
      username: row.username,
      user_is_active: Boolean(row.user_is_active),
      active_class_name: row.active_class_name || null,
      active_course_name: row.active_course_name || null,
    }));

    return {
      students,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  /**
   * Get single student by student ID with current enrollment & enrollment history
   */
  public static async getStudentById(id: number): Promise<StudentWithUser | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        s.id,
        s.user_id,
        s.student_number,
        s.full_name,
        DATE_FORMAT(s.date_of_birth, '%Y-%m-%d') as date_of_birth,
        s.gender,
        s.phone,
        s.address,
        DATE_FORMAT(s.admission_date, '%Y-%m-%d') as admission_date,
        s.status,
        s.created_at,
        s.updated_at,
        u.email,
        u.username,
        u.is_active as user_is_active
       FROM students s
       JOIN users u ON s.user_id = u.id
       WHERE s.id = ?
       LIMIT 1`,
      [id]
    );

    if (rows.length === 0) {
      return null;
    }

    const row = rows[0];

    // Fetch active enrollment and history
    let activeEnrollment = null;
    let enrollmentHistory: any[] = [];
    try {
      activeEnrollment = await EnrollmentsService.getStudentActiveEnrollment(id);
      enrollmentHistory = await EnrollmentsService.getStudentEnrollmentHistory(id);
    } catch {
      // Table may be empty during initial setups
    }

    return {
      id: row.id,
      user_id: row.user_id,
      student_number: row.student_number,
      full_name: row.full_name,
      date_of_birth: row.date_of_birth,
      gender: row.gender,
      phone: row.phone,
      address: row.address,
      admission_date: row.admission_date,
      status: row.status,
      created_at: row.created_at,
      updated_at: row.updated_at,
      email: row.email,
      username: row.username,
      user_is_active: Boolean(row.user_is_active),
      active_class_name: activeEnrollment ? `${activeEnrollment.class.name} (${activeEnrollment.class.division})` : null,
      active_course_name: activeEnrollment ? activeEnrollment.course.name : null,
      active_enrollment: activeEnrollment,
      enrollment_history: enrollmentHistory,
    };
  }

  /**
   * Create a new student and associated user account within a database transaction
   */
  public static async createStudent(
    dto: CreateStudentDTO
  ): Promise<StudentWithUser> {
    const normalizedEmail = dto.email.toLowerCase().trim();
    const studentNumber = dto.student_number.trim();
    const status = dto.status || 'active';
    const isActive = status === 'active';

    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      // 1. Check duplicate email
      const [existingEmailRows] = await connection.query<RowDataPacket[]>(
        'SELECT id FROM users WHERE email = ? LIMIT 1',
        [normalizedEmail]
      );
      if (existingEmailRows.length > 0) {
        const error: any = new Error('A user with this email address already exists');
        error.statusCode = 409;
        throw error;
      }

      // 2. Check duplicate student_number
      const [existingNumberRows] = await connection.query<RowDataPacket[]>(
        'SELECT id FROM students WHERE student_number = ? LIMIT 1',
        [studentNumber]
      );
      if (existingNumberRows.length > 0) {
        const error: any = new Error('A student with this student number already exists');
        error.statusCode = 409;
        throw error;
      }

      // 3. Hash password
      const passwordHash = await hashPassword(dto.password);

      // 4. Insert into users table
      const [userResult] = await connection.query<ResultSetHeader>(
        `INSERT INTO users (username, email, password_hash, role, is_active)
         VALUES (?, ?, ?, 'student', ?)`,
        [studentNumber, normalizedEmail, passwordHash, isActive ? 1 : 0]
      );

      const userId = userResult.insertId;

      // 5. Insert into students table
      const [studentResult] = await connection.query<ResultSetHeader>(
        `INSERT INTO students 
          (user_id, student_number, full_name, date_of_birth, gender, phone, address, admission_date, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          studentNumber,
          dto.full_name.trim(),
          dto.date_of_birth,
          dto.gender,
          dto.phone.trim(),
          dto.address ? dto.address.trim() : null,
          dto.admission_date,
          status,
        ]
      );

      await connection.commit();

      const createdStudent = await this.getStudentById(studentResult.insertId);
      if (!createdStudent) {
        throw new Error('Failed to retrieve newly created student record');
      }

      return createdStudent;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  /**
   * Update student information
   */
  public static async updateStudent(
    id: number,
    dto: UpdateStudentDTO
  ): Promise<StudentWithUser> {
    const existing = await this.getStudentById(id);
    if (!existing) {
      const error: any = new Error('Student not found');
      error.statusCode = 404;
      throw error;
    }

    // If student_number is being changed, verify uniqueness
    if (dto.student_number && dto.student_number.trim() !== existing.student_number) {
      const [duplicate] = await pool.query<RowDataPacket[]>(
        'SELECT id FROM students WHERE student_number = ? AND id != ? LIMIT 1',
        [dto.student_number.trim(), id]
      );
      if (duplicate.length > 0) {
        const error: any = new Error('Student number is already in use by another student');
        error.statusCode = 409;
        throw error;
      }
    }

    const updates: string[] = [];
    const values: any[] = [];

    if (dto.student_number !== undefined) {
      updates.push('student_number = ?');
      values.push(dto.student_number.trim());
    }
    if (dto.full_name !== undefined) {
      updates.push('full_name = ?');
      values.push(dto.full_name.trim());
    }
    if (dto.date_of_birth !== undefined) {
      updates.push('date_of_birth = ?');
      values.push(dto.date_of_birth);
    }
    if (dto.gender !== undefined) {
      updates.push('gender = ?');
      values.push(dto.gender);
    }
    if (dto.phone !== undefined) {
      updates.push('phone = ?');
      values.push(dto.phone.trim());
    }
    if (dto.address !== undefined) {
      updates.push('address = ?');
      values.push(dto.address ? dto.address.trim() : null);
    }
    if (dto.admission_date !== undefined) {
      updates.push('admission_date = ?');
      values.push(dto.admission_date);
    }
    if (dto.status !== undefined) {
      updates.push('status = ?');
      values.push(dto.status);
    }

    if (updates.length > 0) {
      values.push(id);
      await pool.query(
        `UPDATE students SET ${updates.join(', ')} WHERE id = ?`,
        values
      );

      // If status or username updated, sync with users table
      if (dto.status !== undefined) {
        await pool.query(
          'UPDATE users SET is_active = ? WHERE id = ?',
          [dto.status === 'active' ? 1 : 0, existing.user_id]
        );
      }
      if (dto.student_number !== undefined) {
        await pool.query(
          'UPDATE users SET username = ? WHERE id = ?',
          [dto.student_number.trim(), existing.user_id]
        );
      }
    }

    const updated = await this.getStudentById(id);
    return updated!;
  }

  /**
   * Update student and linked user status within a database transaction
   */
  public static async updateStudentStatus(
    id: number,
    status: 'active' | 'inactive'
  ): Promise<StudentWithUser> {
    const existing = await this.getStudentById(id);
    if (!existing) {
      const error: any = new Error('Student not found');
      error.statusCode = 404;
      throw error;
    }

    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      // 1. Update students table
      await connection.query(
        'UPDATE students SET status = ? WHERE id = ?',
        [status, id]
      );

      // 2. Update users table
      await connection.query(
        'UPDATE users SET is_active = ? WHERE id = ?',
        [status === 'active' ? 1 : 0, existing.user_id]
      );

      await connection.commit();

      const updated = await this.getStudentById(id);
      return updated!;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }
}
