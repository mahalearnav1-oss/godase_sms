import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { pool } from '../config/database.js';
import {
  Subject,
  CreateSubjectDTO,
  UpdateSubjectDTO,
  SubjectQueryOptions,
  PaginatedSubjectsResult,
} from '../models/subject.model.js';
import { AcademicStatus } from '../models/department.model.js';

export class SubjectsService {
  /**
   * List paginated subjects with search, type filter, and sorting
   */
  public static async getSubjects(
    options: SubjectQueryOptions
  ): Promise<PaginatedSubjectsResult> {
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

    if (options.subject_type && options.subject_type.trim()) {
      whereClauses.push('subject_type = ?');
      queryParams.push(options.subject_type.trim());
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
      credits: 'credits',
      subject_type: 'subject_type',
      status: 'status',
      created_at: 'created_at',
    };

    const sortBy = options.sortBy && allowedSortColumns[options.sortBy]
      ? allowedSortColumns[options.sortBy]
      : 'id';
    const sortOrder = options.sortOrder === 'ASC' ? 'ASC' : 'DESC';

    // 1. Count
    const [countRows] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) as total FROM subjects ${whereSql}`,
      queryParams
    );
    const total = Number(countRows[0]?.total) || 0;
    const totalPages = Math.ceil(total / limit);

    // 2. Records
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT id, name, code, credits, subject_type, status, created_at, updated_at
       FROM subjects
       ${whereSql}
       ORDER BY ${sortBy} ${sortOrder}
       LIMIT ? OFFSET ?`,
      [...queryParams, limit, offset]
    );

    const subjects: Subject[] = rows.map((row) => ({
      id: row.id,
      name: row.name,
      code: row.code,
      credits: row.credits,
      subject_type: row.subject_type,
      status: row.status,
      created_at: row.created_at,
      updated_at: row.updated_at,
    }));

    return {
      subjects,
      pagination: {
        page,
        limit,
        total,
        totalPages,
      },
    };
  }

  /**
   * Get single subject by ID
   */
  public static async getSubjectById(id: number): Promise<Subject | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id, name, code, credits, subject_type, status, created_at, updated_at FROM subjects WHERE id = ? LIMIT 1',
      [id]
    );

    if (rows.length === 0) return null;

    const row = rows[0];
    return {
      id: row.id,
      name: row.name,
      code: row.code,
      credits: row.credits,
      subject_type: row.subject_type,
      status: row.status,
      created_at: row.created_at,
      updated_at: row.updated_at,
    };
  }

  /**
   * Create new subject
   */
  public static async createSubject(dto: CreateSubjectDTO): Promise<Subject> {
    const name = dto.name.trim();
    const code = dto.code.toUpperCase().trim();
    const credits = Number(dto.credits);
    const subjectType = dto.subject_type;
    const status = dto.status || 'active';

    // Check duplicate code
    const [codeDup] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM subjects WHERE code = ? LIMIT 1',
      [code]
    );
    if (codeDup.length > 0) {
      const error: any = new Error('A subject with this code already exists');
      error.statusCode = 409;
      throw error;
    }

    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO subjects (name, code, credits, subject_type, status) VALUES (?, ?, ?, ?, ?)',
      [name, code, credits, subjectType, status]
    );

    const created = await this.getSubjectById(result.insertId);
    if (!created) {
      throw new Error('Failed to retrieve newly created subject');
    }
    return created;
  }

  /**
   * Update subject
   */
  public static async updateSubject(
    id: number,
    dto: UpdateSubjectDTO
  ): Promise<Subject> {
    const existing = await this.getSubjectById(id);
    if (!existing) {
      const error: any = new Error('Subject not found');
      error.statusCode = 404;
      throw error;
    }

    if (dto.code && dto.code.toUpperCase().trim() !== existing.code) {
      const [codeDup] = await pool.query<RowDataPacket[]>(
        'SELECT id FROM subjects WHERE code = ? AND id != ? LIMIT 1',
        [dto.code.toUpperCase().trim(), id]
      );
      if (codeDup.length > 0) {
        const error: any = new Error('A subject with this code already exists');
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
    if (dto.credits !== undefined) {
      updates.push('credits = ?');
      values.push(Number(dto.credits));
    }
    if (dto.subject_type !== undefined) {
      updates.push('subject_type = ?');
      values.push(dto.subject_type);
    }
    if (dto.status !== undefined) {
      updates.push('status = ?');
      values.push(dto.status);
    }

    if (updates.length > 0) {
      values.push(id);
      await pool.query(
        `UPDATE subjects SET ${updates.join(', ')} WHERE id = ?`,
        values
      );
    }

    const updated = await this.getSubjectById(id);
    return updated!;
  }

  /**
   * Update subject status
   */
  public static async updateSubjectStatus(
    id: number,
    status: AcademicStatus
  ): Promise<Subject> {
    const existing = await this.getSubjectById(id);
    if (!existing) {
      const error: any = new Error('Subject not found');
      error.statusCode = 404;
      throw error;
    }

    await pool.query('UPDATE subjects SET status = ? WHERE id = ?', [status, id]);
    const updated = await this.getSubjectById(id);
    return updated!;
  }
}
