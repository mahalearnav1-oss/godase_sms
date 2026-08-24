import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { pool } from '../config/database.js';
import {
  CourseWithDepartment,
  CreateCourseDTO,
  UpdateCourseDTO,
  CourseQueryOptions,
  PaginatedCoursesResult,
} from '../models/course.model.js';
import { AcademicStatus } from '../models/department.model.js';

export class CoursesService {
  /**
   * List paginated courses with department join, search, and filtering
   */
  public static async getCourses(
    options: CourseQueryOptions
  ): Promise<PaginatedCoursesResult> {
    const page = Math.max(1, Number(options.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(options.limit) || 10));
    const offset = (page - 1) * limit;

    const whereClauses: string[] = [];
    const queryParams: any[] = [];

    if (options.search && options.search.trim()) {
      const searchTerm = `%${options.search.trim()}%`;
      whereClauses.push('(c.name LIKE ? OR c.code LIKE ? OR d.name LIKE ?)');
      queryParams.push(searchTerm, searchTerm, searchTerm);
    }

    if (options.department_id && Number(options.department_id) > 0) {
      whereClauses.push('c.department_id = ?');
      queryParams.push(Number(options.department_id));
    }

    if (options.status && options.status.trim()) {
      whereClauses.push('c.status = ?');
      queryParams.push(options.status.trim());
    }

    const whereSql =
      whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    const allowedSortColumns: Record<string, string> = {
      id: 'c.id',
      name: 'c.name',
      code: 'c.code',
      duration_years: 'c.duration_years',
      status: 'c.status',
      created_at: 'c.created_at',
    };

    const sortBy = options.sortBy && allowedSortColumns[options.sortBy]
      ? allowedSortColumns[options.sortBy]
      : 'c.id';
    const sortOrder = options.sortOrder === 'ASC' ? 'ASC' : 'DESC';

    // 1. Count
    const [countRows] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) as total
       FROM courses c
       JOIN departments d ON c.department_id = d.id
       ${whereSql}`,
      queryParams
    );
    const total = Number(countRows[0]?.total) || 0;
    const totalPages = Math.ceil(total / limit);

    // 2. Records
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        c.id,
        c.department_id,
        c.name,
        c.code,
        c.duration_years,
        c.description,
        c.status,
        c.created_at,
        c.updated_at,
        d.name as department_name,
        d.code as department_code
       FROM courses c
       JOIN departments d ON c.department_id = d.id
       ${whereSql}
       ORDER BY ${sortBy} ${sortOrder}
       LIMIT ? OFFSET ?`,
      [...queryParams, limit, offset]
    );

    const courses: CourseWithDepartment[] = rows.map((row) => ({
      id: row.id,
      department_id: row.department_id,
      name: row.name,
      code: row.code,
      duration_years: row.duration_years,
      description: row.description,
      status: row.status,
      created_at: row.created_at,
      updated_at: row.updated_at,
      department_name: row.department_name,
      department_code: row.department_code,
    }));

    return {
      courses,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  /**
   * Get single course by ID
   */
  public static async getCourseById(id: number): Promise<CourseWithDepartment | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        c.id,
        c.department_id,
        c.name,
        c.code,
        c.duration_years,
        c.description,
        c.status,
        c.created_at,
        c.updated_at,
        d.name as department_name,
        d.code as department_code
       FROM courses c
       JOIN departments d ON c.department_id = d.id
       WHERE c.id = ?
       LIMIT 1`,
      [id]
    );

    if (rows.length === 0) return null;

    const row = rows[0];
    return {
      id: row.id,
      department_id: row.department_id,
      name: row.name,
      code: row.code,
      duration_years: row.duration_years,
      description: row.description,
      status: row.status,
      created_at: row.created_at,
      updated_at: row.updated_at,
      department_name: row.department_name,
      department_code: row.department_code,
    };
  }

  /**
   * Create new course
   */
  public static async createCourse(dto: CreateCourseDTO): Promise<CourseWithDepartment> {
    const departmentId = Number(dto.department_id);
    const name = dto.name.trim();
    const code = dto.code.toUpperCase().trim();
    const durationYears = Number(dto.duration_years);
    const description = dto.description ? dto.description.trim() : null;
    const status = dto.status || 'active';

    // 1. Verify department exists and is active
    const [deptRows] = await pool.query<RowDataPacket[]>(
      'SELECT id, status FROM departments WHERE id = ? LIMIT 1',
      [departmentId]
    );
    if (deptRows.length === 0) {
      const error: any = new Error('Selected department does not exist');
      error.statusCode = 404;
      throw error;
    }
    if (deptRows[0].status !== 'active') {
      const error: any = new Error('Cannot assign a course to an inactive department');
      error.statusCode = 400;
      throw error;
    }

    // 2. Check duplicate code
    const [codeDup] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM courses WHERE code = ? LIMIT 1',
      [code]
    );
    if (codeDup.length > 0) {
      const error: any = new Error('A course with this code already exists');
      error.statusCode = 409;
      throw error;
    }

    // 3. Check duplicate name in department
    const [nameDup] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM courses WHERE department_id = ? AND name = ? LIMIT 1',
      [departmentId, name]
    );
    if (nameDup.length > 0) {
      const error: any = new Error('A course with this name already exists in the selected department');
      error.statusCode = 409;
      throw error;
    }

    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO courses (department_id, name, code, duration_years, description, status) VALUES (?, ?, ?, ?, ?, ?)',
      [departmentId, name, code, durationYears, description, status]
    );

    const created = await this.getCourseById(result.insertId);
    if (!created) {
      throw new Error('Failed to retrieve newly created course');
    }
    return created;
  }

  /**
   * Update course
   */
  public static async updateCourse(
    id: number,
    dto: UpdateCourseDTO
  ): Promise<CourseWithDepartment> {
    const existing = await this.getCourseById(id);
    if (!existing) {
      const error: any = new Error('Course not found');
      error.statusCode = 404;
      throw error;
    }

    const targetDeptId = dto.department_id ? Number(dto.department_id) : existing.department_id;
    const targetName = dto.name ? dto.name.trim() : existing.name;

    if (dto.department_id && dto.department_id !== existing.department_id) {
      const [deptRows] = await pool.query<RowDataPacket[]>(
        'SELECT id, status FROM departments WHERE id = ? LIMIT 1',
        [targetDeptId]
      );
      if (deptRows.length === 0) {
        const error: any = new Error('Target department does not exist');
        error.statusCode = 404;
        throw error;
      }
      if (deptRows[0].status !== 'active') {
        const error: any = new Error('Cannot assign a course to an inactive department');
        error.statusCode = 400;
        throw error;
      }
    }

    if (dto.code && dto.code.toUpperCase().trim() !== existing.code) {
      const [codeDup] = await pool.query<RowDataPacket[]>(
        'SELECT id FROM courses WHERE code = ? AND id != ? LIMIT 1',
        [dto.code.toUpperCase().trim(), id]
      );
      if (codeDup.length > 0) {
        const error: any = new Error('A course with this code already exists');
        error.statusCode = 409;
        throw error;
      }
    }

    if (
      (dto.name && dto.name.trim() !== existing.name) ||
      (dto.department_id && dto.department_id !== existing.department_id)
    ) {
      const [nameDup] = await pool.query<RowDataPacket[]>(
        'SELECT id FROM courses WHERE department_id = ? AND name = ? AND id != ? LIMIT 1',
        [targetDeptId, targetName, id]
      );
      if (nameDup.length > 0) {
        const error: any = new Error('A course with this name already exists in the selected department');
        error.statusCode = 409;
        throw error;
      }
    }

    const updates: string[] = [];
    const values: any[] = [];

    if (dto.department_id !== undefined) {
      updates.push('department_id = ?');
      values.push(Number(dto.department_id));
    }
    if (dto.name !== undefined) {
      updates.push('name = ?');
      values.push(dto.name.trim());
    }
    if (dto.code !== undefined) {
      updates.push('code = ?');
      values.push(dto.code.toUpperCase().trim());
    }
    if (dto.duration_years !== undefined) {
      updates.push('duration_years = ?');
      values.push(Number(dto.duration_years));
    }
    if (dto.description !== undefined) {
      updates.push('description = ?');
      values.push(dto.description ? dto.description.trim() : null);
    }
    if (dto.status !== undefined) {
      updates.push('status = ?');
      values.push(dto.status);
    }

    if (updates.length > 0) {
      values.push(id);
      await pool.query(
        `UPDATE courses SET ${updates.join(', ')} WHERE id = ?`,
        values
      );
    }

    const updated = await this.getCourseById(id);
    return updated!;
  }

  /**
   * Update course status
   */
  public static async updateCourseStatus(
    id: number,
    status: AcademicStatus
  ): Promise<CourseWithDepartment> {
    const existing = await this.getCourseById(id);
    if (!existing) {
      const error: any = new Error('Course not found');
      error.statusCode = 404;
      throw error;
    }

    await pool.query('UPDATE courses SET status = ? WHERE id = ?', [status, id]);
    const updated = await this.getCourseById(id);
    return updated!;
  }
}
