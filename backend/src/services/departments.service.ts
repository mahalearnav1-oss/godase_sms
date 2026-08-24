import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { pool } from '../config/database.js';
import {
  Department,
  CreateDepartmentDTO,
  UpdateDepartmentDTO,
  DepartmentQueryOptions,
  PaginatedDepartmentsResult,
  AcademicStatus,
} from '../models/department.model.js';

export class DepartmentsService {
  /**
   * List paginated departments with search, status filtering, and sorting
   */
  public static async getDepartments(
    options: DepartmentQueryOptions
  ): Promise<PaginatedDepartmentsResult> {
    const page = Math.max(1, Number(options.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(options.limit) || 10));
    const offset = (page - 1) * limit;

    const whereClauses: string[] = [];
    const queryParams: any[] = [];

    if (options.search && options.search.trim()) {
      const searchTerm = `%${options.search.trim()}%`;
      whereClauses.push('(name LIKE ? OR code LIKE ?)');
      queryParams.push(searchTerm, searchTerm);
    }

    if (options.status && options.status.trim()) {
      whereClauses.push('status = ?');
      queryParams.push(options.status.trim());
    }

    const whereSql =
      whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    const allowedSortColumns: Record<string, string> = {
      id: 'id',
      name: 'name',
      code: 'code',
      status: 'status',
      created_at: 'created_at',
    };

    const sortBy = options.sortBy && allowedSortColumns[options.sortBy]
      ? allowedSortColumns[options.sortBy]
      : 'id';
    const sortOrder = options.sortOrder === 'ASC' ? 'ASC' : 'DESC';

    // 1. Total matching count
    const [countRows] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) as total FROM departments ${whereSql}`,
      queryParams
    );
    const total = Number(countRows[0]?.total) || 0;
    const totalPages = Math.ceil(total / limit);

    // 2. Paginated records
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT id, name, code, description, status, created_at, updated_at
       FROM departments
       ${whereSql}
       ORDER BY ${sortBy} ${sortOrder}
       LIMIT ? OFFSET ?`,
      [...queryParams, limit, offset]
    );

    const departments: Department[] = rows.map((row) => ({
      id: row.id,
      name: row.name,
      code: row.code,
      description: row.description,
      status: row.status,
      created_at: row.created_at,
      updated_at: row.updated_at,
    }));

    return {
      departments,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  /**
   * Get single department by ID
   */
  public static async getDepartmentById(id: number): Promise<Department | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id, name, code, description, status, created_at, updated_at FROM departments WHERE id = ? LIMIT 1',
      [id]
    );

    if (rows.length === 0) return null;

    const row = rows[0];
    return {
      id: row.id,
      name: row.name,
      code: row.code,
      description: row.description,
      status: row.status,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  /**
   * Create a new department
   */
  public static async createDepartment(dto: CreateDepartmentDTO): Promise<Department> {
    const name = dto.name.trim();
    const code = dto.code.toUpperCase().trim();
    const description = dto.description ? dto.description.trim() : null;
    const status = dto.status || 'active';

    // Check duplicate name
    const [nameDup] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM departments WHERE name = ? LIMIT 1',
      [name]
    );
    if (nameDup.length > 0) {
      const error: any = new Error('A department with this name already exists');
      error.statusCode = 409;
      throw error;
    }

    // Check duplicate code
    const [codeDup] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM departments WHERE code = ? LIMIT 1',
      [code]
    );
    if (codeDup.length > 0) {
      const error: any = new Error('A department with this code already exists');
      error.statusCode = 409;
      throw error;
    }

    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO departments (name, code, description, status) VALUES (?, ?, ?, ?)',
      [name, code, description, status]
    );

    const created = await this.getDepartmentById(result.insertId);
    if (!created) {
      throw new Error('Failed to retrieve newly created department');
    }
    return created;
  }

  /**
   * Update department
   */
  public static async updateDepartment(
    id: number,
    dto: UpdateDepartmentDTO
  ): Promise<Department> {
    const existing = await this.getDepartmentById(id);
    if (!existing) {
      const error: any = new Error('Department not found');
      error.statusCode = 404;
      throw error;
    }

    if (dto.name && dto.name.trim() !== existing.name) {
      const [nameDup] = await pool.query<RowDataPacket[]>(
        'SELECT id FROM departments WHERE name = ? AND id != ? LIMIT 1',
        [dto.name.trim(), id]
      );
      if (nameDup.length > 0) {
        const error: any = new Error('A department with this name already exists');
        error.statusCode = 409;
        throw error;
      }
    }

    if (dto.code && dto.code.toUpperCase().trim() !== existing.code) {
      const [codeDup] = await pool.query<RowDataPacket[]>(
        'SELECT id FROM departments WHERE code = ? AND id != ? LIMIT 1',
        [dto.code.toUpperCase().trim(), id]
      );
      if (codeDup.length > 0) {
        const error: any = new Error('A department with this code already exists');
        error.statusCode = 409;
        throw error;
      }
    }

    const updates: string[] = [];
    const values: any[] = [];

    if (dto.name !== undefined) {
      updates.push('name = ?');
      values.push(dto.name.trim());
    }
    if (dto.code !== undefined) {
      updates.push('code = ?');
      values.push(dto.code.toUpperCase().trim());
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
        `UPDATE departments SET ${updates.join(', ')} WHERE id = ?`,
        values
      );
    }

    const updated = await this.getDepartmentById(id);
    return updated!;
  }

  /**
   * Update department status
   */
  public static async updateDepartmentStatus(
    id: number,
    status: AcademicStatus
  ): Promise<Department> {
    const existing = await this.getDepartmentById(id);
    if (!existing) {
      const error: any = new Error('Department not found');
      error.statusCode = 404;
      throw error;
    }

    await pool.query('UPDATE departments SET status = ? WHERE id = ?', [status, id]);
    const updated = await this.getDepartmentById(id);
    return updated!;
  }
}
