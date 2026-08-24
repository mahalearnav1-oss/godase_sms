import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { pool } from '../config/database.js';
import {
  TeacherWithUser,
  CreateTeacherDTO,
  UpdateTeacherDTO,
  TeacherQueryOptions,
  PaginatedTeachersResult,
} from '../models/teacher.model.js';
import { hashPassword } from '../utils/auth.utils.js';

export class TeachersService {
  /**
   * List paginated teachers with search, status filtering, and sorting
   */
  public static async getTeachers(
    options: TeacherQueryOptions
  ): Promise<PaginatedTeachersResult> {
    const page = Math.max(1, Number(options.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(options.limit) || 10));
    const offset = (page - 1) * limit;

    const whereClauses: string[] = [];
    const queryParams: any[] = [];

    // Search filter across employee_number, full_name, users.email, and specialization
    if (options.search && options.search.trim()) {
      const searchTerm = `%${options.search.trim()}%`;
      whereClauses.push(
        '(t.employee_number LIKE ? OR t.full_name LIKE ? OR u.email LIKE ? OR t.specialization LIKE ?)'
      );
      queryParams.push(searchTerm, searchTerm, searchTerm, searchTerm);
    }

    // Status filter
    if (options.status && options.status.trim()) {
      whereClauses.push('t.status = ?');
      queryParams.push(options.status.trim());
    }

    const whereSql =
      whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    // Allowed sort columns
    const allowedSortColumns: Record<string, string> = {
      id: 't.id',
      employee_number: 't.employee_number',
      full_name: 't.full_name',
      joining_date: 't.joining_date',
      qualification: 't.qualification',
      status: 't.status',
      created_at: 't.created_at',
    };

    const sortBy = options.sortBy && allowedSortColumns[options.sortBy]
      ? allowedSortColumns[options.sortBy]
      : 't.id';
    const sortOrder = options.sortOrder === 'ASC' ? 'ASC' : 'DESC';

    // 1. Get total matching count
    const [countRows] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) as total
       FROM teachers t
       JOIN users u ON t.user_id = u.id
       ${whereSql}`,
      queryParams
    );
    const total = Number(countRows[0]?.total) || 0;
    const totalPages = Math.ceil(total / limit);

    // 2. Fetch paginated records
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        t.id,
        t.user_id,
        t.employee_number,
        t.full_name,
        DATE_FORMAT(t.date_of_birth, '%Y-%m-%d') as date_of_birth,
        t.gender,
        t.phone,
        t.address,
        DATE_FORMAT(t.joining_date, '%Y-%m-%d') as joining_date,
        t.qualification,
        t.specialization,
        t.status,
        t.created_at,
        t.updated_at,
        u.email,
        u.username,
        u.is_active as user_is_active
       FROM teachers t
       JOIN users u ON t.user_id = u.id
       ${whereSql}
       ORDER BY ${sortBy} ${sortOrder}
       LIMIT ? OFFSET ?`,
      [...queryParams, limit, offset]
    );

    const teachers: TeacherWithUser[] = rows.map((row) => ({
      id: row.id,
      user_id: row.user_id,
      employee_number: row.employee_number,
      full_name: row.full_name,
      date_of_birth: row.date_of_birth,
      gender: row.gender,
      phone: row.phone,
      address: row.address,
      joining_date: row.joining_date,
      qualification: row.qualification,
      specialization: row.specialization,
      status: row.status,
      created_at: row.created_at,
      updated_at: row.updated_at,
      email: row.email,
      username: row.username,
      user_is_active: Boolean(row.user_is_active),
    }));

    return {
      teachers,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  /**
   * Get single teacher by teacher ID
   */
  public static async getTeacherById(id: number): Promise<TeacherWithUser | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        t.id,
        t.user_id,
        t.employee_number,
        t.full_name,
        DATE_FORMAT(t.date_of_birth, '%Y-%m-%d') as date_of_birth,
        t.gender,
        t.phone,
        t.address,
        DATE_FORMAT(t.joining_date, '%Y-%m-%d') as joining_date,
        t.qualification,
        t.specialization,
        t.status,
        t.created_at,
        t.updated_at,
        u.email,
        u.username,
        u.is_active as user_is_active
       FROM teachers t
       JOIN users u ON t.user_id = u.id
       WHERE t.id = ?
       LIMIT 1`,
      [id]
    );

    if (rows.length === 0) {
      return null;
    }

    const row = rows[0];
    return {
      id: row.id,
      user_id: row.user_id,
      employee_number: row.employee_number,
      full_name: row.full_name,
      date_of_birth: row.date_of_birth,
      gender: row.gender,
      phone: row.phone,
      address: row.address,
      joining_date: row.joining_date,
      qualification: row.qualification,
      specialization: row.specialization,
      status: row.status,
      created_at: row.created_at,
      updated_at: row.updated_at,
      email: row.email,
      username: row.username,
      user_is_active: Boolean(row.user_is_active),
    };
  }

  /**
   * Create a new teacher and linked user account within a database transaction
   */
  public static async createTeacher(
    dto: CreateTeacherDTO
  ): Promise<TeacherWithUser> {
    const normalizedEmail = dto.email.toLowerCase().trim();
    const employeeNumber = dto.employee_number.trim();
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

      // 2. Check duplicate employee_number
      const [existingNumberRows] = await connection.query<RowDataPacket[]>(
        'SELECT id FROM teachers WHERE employee_number = ? LIMIT 1',
        [employeeNumber]
      );
      if (existingNumberRows.length > 0) {
        const error: any = new Error('A teacher with this employee number already exists');
        error.statusCode = 409;
        throw error;
      }

      // 3. Hash password
      const passwordHash = await hashPassword(dto.password);

      // 4. Insert into users table
      const [userResult] = await connection.query<ResultSetHeader>(
        `INSERT INTO users (username, email, password_hash, role, is_active)
         VALUES (?, ?, ?, 'teacher', ?)`,
        [employeeNumber, normalizedEmail, passwordHash, isActive ? 1 : 0]
      );

      const userId = userResult.insertId;

      // 5. Insert into teachers table
      const [teacherResult] = await connection.query<ResultSetHeader>(
        `INSERT INTO teachers 
          (user_id, employee_number, full_name, date_of_birth, gender, phone, address, joining_date, qualification, specialization, status)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          employeeNumber,
          dto.full_name.trim(),
          dto.date_of_birth,
          dto.gender,
          dto.phone.trim(),
          dto.address ? dto.address.trim() : null,
          dto.joining_date,
          dto.qualification.trim(),
          dto.specialization ? dto.specialization.trim() : null,
          status,
        ]
      );

      await connection.commit();

      const createdTeacher = await this.getTeacherById(teacherResult.insertId);
      if (!createdTeacher) {
        throw new Error('Failed to retrieve newly created teacher record');
      }

      return createdTeacher;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  /**
   * Update teacher information
   */
  public static async updateTeacher(
    id: number,
    dto: UpdateTeacherDTO
  ): Promise<TeacherWithUser> {
    const existing = await this.getTeacherById(id);
    if (!existing) {
      const error: any = new Error('Teacher not found');
      error.statusCode = 404;
      throw error;
    }

    // If employee_number is changed, verify uniqueness
    if (dto.employee_number && dto.employee_number.trim() !== existing.employee_number) {
      const [duplicate] = await pool.query<RowDataPacket[]>(
        'SELECT id FROM teachers WHERE employee_number = ? AND id != ? LIMIT 1',
        [dto.employee_number.trim(), id]
      );
      if (duplicate.length > 0) {
        const error: any = new Error('Employee number is already in use by another teacher');
        error.statusCode = 409;
        throw error;
      }
    }

    const updates: string[] = [];
    const values: any[] = [];

    if (dto.employee_number !== undefined) {
      updates.push('employee_number = ?');
      values.push(dto.employee_number.trim());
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
    if (dto.qualification !== undefined) {
      updates.push('qualification = ?');
      values.push(dto.qualification.trim());
    }
    if (dto.specialization !== undefined) {
      updates.push('specialization = ?');
      values.push(dto.specialization ? dto.specialization.trim() : null);
    }
    if (dto.phone !== undefined) {
      updates.push('phone = ?');
      values.push(dto.phone.trim());
    }
    if (dto.address !== undefined) {
      updates.push('address = ?');
      values.push(dto.address ? dto.address.trim() : null);
    }
    if (dto.joining_date !== undefined) {
      updates.push('joining_date = ?');
      values.push(dto.joining_date);
    }
    if (dto.status !== undefined) {
      updates.push('status = ?');
      values.push(dto.status);
    }

    if (updates.length > 0) {
      values.push(id);
      await pool.query(
        `UPDATE teachers SET ${updates.join(', ')} WHERE id = ?`,
        values
      );

      // If status or username updated, sync with users table
      if (dto.status !== undefined) {
        await pool.query(
          'UPDATE users SET is_active = ? WHERE id = ?',
          [dto.status === 'active' ? 1 : 0, existing.user_id]
        );
      }
      if (dto.employee_number !== undefined) {
        await pool.query(
          'UPDATE users SET username = ? WHERE id = ?',
          [dto.employee_number.trim(), existing.user_id]
        );
      }
    }

    const updated = await this.getTeacherById(id);
    return updated!;
  }

  /**
   * Update teacher and linked user status within a database transaction
   */
  public static async updateTeacherStatus(
    id: number,
    status: 'active' | 'inactive'
  ): Promise<TeacherWithUser> {
    const existing = await this.getTeacherById(id);
    if (!existing) {
      const error: any = new Error('Teacher not found');
      error.statusCode = 404;
      throw error;
    }

    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
      // 1. Update teachers table
      await connection.query(
        'UPDATE teachers SET status = ? WHERE id = ?',
        [status, id]
      );

      // 2. Update users table
      await connection.query(
        'UPDATE users SET is_active = ? WHERE id = ?',
        [status === 'active' ? 1 : 0, existing.user_id]
      );

      await connection.commit();

      const updated = await this.getTeacherById(id);
      return updated!;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }
}
