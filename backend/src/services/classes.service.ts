import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { pool } from '../config/database.js';
import {
  ClassWithCourse,
  CreateClassDTO,
  UpdateClassDTO,
  ClassQueryOptions,
  PaginatedClassesResult,
} from '../models/class.model.js';
import { AcademicStatus } from '../models/department.model.js';

export class ClassesService {
  /**
   * List paginated classes with course join, search, and filtering
   */
  public static async getClasses(
    options: ClassQueryOptions
  ): Promise<PaginatedClassesResult> {
    const page = Math.max(1, Number(options.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(options.limit) || 10));
    const offset = (page - 1) * limit;

    const whereClauses: string[] = [];
    const queryParams: any[] = [];

    if (options.search && options.search.trim()) {
      const searchTerm = `%${options.search.trim()}%`;
      whereClauses.push(
        '(cl.name LIKE ? OR cl.academic_year LIKE ? OR cl.division LIKE ? OR co.name LIKE ? OR co.code LIKE ?)'
      );
      queryParams.push(searchTerm, searchTerm, searchTerm, searchTerm, searchTerm);
    }

    if (options.course_id && Number(options.course_id) > 0) {
      whereClauses.push('cl.course_id = ?');
      queryParams.push(Number(options.course_id));
    }

    if (options.academic_year && options.academic_year.trim()) {
      whereClauses.push('cl.academic_year = ?');
      queryParams.push(options.academic_year.trim());
    }

    if (options.semester && Number(options.semester) > 0) {
      whereClauses.push('cl.semester = ?');
      queryParams.push(Number(options.semester));
    }

    if (options.status && options.status.trim()) {
      whereClauses.push('cl.status = ?');
      queryParams.push(options.status.trim());
    }

    const whereSql =
      whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    const allowedSortColumns: Record<string, string> = {
      id: 'cl.id',
      name: 'cl.name',
      academic_year: 'cl.academic_year',
      semester: 'cl.semester',
      division: 'cl.division',
      status: 'cl.status',
      created_at: 'cl.created_at',
    };

    const sortBy = options.sortBy && allowedSortColumns[options.sortBy]
      ? allowedSortColumns[options.sortBy]
      : 'cl.id';
    const sortOrder = options.sortOrder === 'ASC' ? 'ASC' : 'DESC';

    // 1. Count
    const [countRows] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) as total
       FROM classes cl
       JOIN courses co ON cl.course_id = co.id
       JOIN departments d ON co.department_id = d.id
       ${whereSql}`,
      queryParams
    );
    const total = Number(countRows[0]?.total) || 0;
    const totalPages = Math.ceil(total / limit);

    // 2. Records
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        cl.id,
        cl.course_id,
        cl.name,
        cl.academic_year,
        cl.semester,
        cl.division,
        cl.status,
        cl.created_at,
        cl.updated_at,
        co.name as course_name,
        co.code as course_code,
        d.id as department_id,
        d.name as department_name
       FROM classes cl
       JOIN courses co ON cl.course_id = co.id
       JOIN departments d ON co.department_id = d.id
       ${whereSql}
       ORDER BY ${sortBy} ${sortOrder}
       LIMIT ? OFFSET ?`,
      [...queryParams, limit, offset]
    );

    const classes: ClassWithCourse[] = rows.map((row) => ({
      id: row.id,
      course_id: row.course_id,
      name: row.name,
      academic_year: row.academic_year,
      semester: row.semester,
      division: row.division,
      status: row.status,
      created_at: row.created_at,
      updated_at: row.updated_at,
      course_name: row.course_name,
      course_code: row.course_code,
      department_id: row.department_id,
      department_name: row.department_name,
    }));

    return {
      classes,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  /**
   * Get single class by ID
   */
  public static async getClassById(id: number): Promise<ClassWithCourse | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        cl.id,
        cl.course_id,
        cl.name,
        cl.academic_year,
        cl.semester,
        cl.division,
        cl.status,
        cl.created_at,
        cl.updated_at,
        co.name as course_name,
        co.code as course_code,
        d.id as department_id,
        d.name as department_name
       FROM classes cl
       JOIN courses co ON cl.course_id = co.id
       JOIN departments d ON co.department_id = d.id
       WHERE cl.id = ?
       LIMIT 1`,
      [id]
    );

    if (rows.length === 0) return null;

    const row = rows[0];
    return {
      id: row.id,
      course_id: row.course_id,
      name: row.name,
      academic_year: row.academic_year,
      semester: row.semester,
      division: row.division,
      status: row.status,
      created_at: row.created_at,
      updated_at: row.updated_at,
      course_name: row.course_name,
      course_code: row.course_code,
      department_id: row.department_id,
      department_name: row.department_name,
    };
  }

  /**
   * Create new class
   */
  public static async createClass(dto: CreateClassDTO): Promise<ClassWithCourse> {
    const courseId = Number(dto.course_id);
    const name = dto.name.trim();
    const academicYear = dto.academic_year.trim();
    const semester = Number(dto.semester);
    const division = dto.division.toUpperCase().trim();
    const status = dto.status || 'active';

    // 1. Verify parent course exists and is active
    const [courseRows] = await pool.query<RowDataPacket[]>(
      'SELECT id, status FROM courses WHERE id = ? LIMIT 1',
      [courseId]
    );
    if (courseRows.length === 0) {
      const error: any = new Error('Selected course does not exist');
      error.statusCode = 404;
      throw error;
    }
    if (courseRows[0].status !== 'active') {
      const error: any = new Error('Cannot assign a class to an inactive course');
      error.statusCode = 400;
      throw error;
    }

    // 2. Check duplicate combination (course_id, academic_year, semester, division)
    const [dupRows] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM classes WHERE course_id = ? AND academic_year = ? AND semester = ? AND division = ? LIMIT 1',
      [courseId, academicYear, semester, division]
    );
    if (dupRows.length > 0) {
      const error: any = new Error('A class with this course, academic year, semester, and division already exists');
      error.statusCode = 409;
      throw error;
    }

    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO classes (course_id, name, academic_year, semester, division, status) VALUES (?, ?, ?, ?, ?, ?)',
      [courseId, name, academicYear, semester, division, status]
    );

    const created = await this.getClassById(result.insertId);
    if (!created) {
      throw new Error('Failed to retrieve newly created class');
    }
    return created;
  }

  /**
   * Update class
   */
  public static async updateClass(
    id: number,
    dto: UpdateClassDTO
  ): Promise<ClassWithCourse> {
    const existing = await this.getClassById(id);
    if (!existing) {
      const error: any = new Error('Class not found');
      error.statusCode = 404;
      throw error;
    }

    const targetCourseId = dto.course_id !== undefined ? Number(dto.course_id) : existing.course_id;
    const targetAcademicYear = dto.academic_year !== undefined ? dto.academic_year.trim() : existing.academic_year;
    const targetSemester = dto.semester !== undefined ? Number(dto.semester) : existing.semester;
    const targetDivision = dto.division !== undefined ? dto.division.toUpperCase().trim() : existing.division;

    if (dto.course_id !== undefined && dto.course_id !== existing.course_id) {
      const [courseRows] = await pool.query<RowDataPacket[]>(
        'SELECT id, status FROM courses WHERE id = ? LIMIT 1',
        [targetCourseId]
      );
      if (courseRows.length === 0) {
        const error: any = new Error('Target course does not exist');
        error.statusCode = 404;
        throw error;
      }
      if (courseRows[0].status !== 'active') {
        const error: any = new Error('Cannot assign a class to an inactive course');
        error.statusCode = 400;
        throw error;
      }
    }

    // Check duplicate combination
    if (
      dto.course_id !== undefined ||
      dto.academic_year !== undefined ||
      dto.semester !== undefined ||
      dto.division !== undefined
    ) {
      const [dupRows] = await pool.query<RowDataPacket[]>(
        'SELECT id FROM classes WHERE course_id = ? AND academic_year = ? AND semester = ? AND division = ? AND id != ? LIMIT 1',
        [targetCourseId, targetAcademicYear, targetSemester, targetDivision, id]
      );
      if (dupRows.length > 0) {
        const error: any = new Error('A class with this course, academic year, semester, and division already exists');
        error.statusCode = 409;
        throw error;
      }
    }

    const updates: string[] = [];
    const values: any[] = [];

    if (dto.course_id !== undefined) {
      updates.push('course_id = ?');
      values.push(targetCourseId);
    }
    if (dto.name !== undefined) {
      updates.push('name = ?');
      values.push(dto.name.trim());
    }
    if (dto.academic_year !== undefined) {
      updates.push('academic_year = ?');
      values.push(targetAcademicYear);
    }
    if (dto.semester !== undefined) {
      updates.push('semester = ?');
      values.push(targetSemester);
    }
    if (dto.division !== undefined) {
      updates.push('division = ?');
      values.push(targetDivision);
    }
    if (dto.status !== undefined) {
      updates.push('status = ?');
      values.push(dto.status);
    }

    if (updates.length > 0) {
      values.push(id);
      await pool.query(
        `UPDATE classes SET ${updates.join(', ')} WHERE id = ?`,
        values
      );
    }

    const updated = await this.getClassById(id);
    return updated!;
  }

  /**
   * Update class status
   */
  public static async updateClassStatus(
    id: number,
    status: AcademicStatus
  ): Promise<ClassWithCourse> {
    const existing = await this.getClassById(id);
    if (!existing) {
      const error: any = new Error('Class not found');
      error.statusCode = 404;
      throw error;
    }

    await pool.query('UPDATE classes SET status = ? WHERE id = ?', [status, id]);
    const updated = await this.getClassById(id);
    return updated!;
  }
}
