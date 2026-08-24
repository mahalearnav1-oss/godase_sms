import pool from '../config/database.js';
import { RowDataPacket, ResultSetHeader } from 'mysql2';
import {
  Notice,
  NoticeRow,
  CreateNoticeInput,
  UpdateNoticeInput,
  NoticeFilters,
  PaginatedNotices,
  NoticeStatus,
} from '../models/notice.model.js';
import { ApiError } from '../utils/apiResponse.js';

export class NoticesService {
  private static formatNotice(row: NoticeRow): Notice {
    return {
      id: row.id,
      title: row.title,
      content: row.content,
      category: row.category || 'general',
      priority: row.priority,
      target_audience: row.target_audience || 'all',
      audience: row.target_audience || 'all', // Alias for compatibility
      publish_date: row.publish_date ? new Date(row.publish_date).toISOString() : null,
      published_at: row.publish_date ? new Date(row.publish_date).toISOString() : null, // Alias
      expiry_date: row.expiry_date ? new Date(row.expiry_date).toISOString() : null,
      created_by: row.created_by,
      status: row.status,
      created_at: new Date(row.created_at).toISOString(),
      updated_at: new Date(row.updated_at).toISOString(),
      author: row.author_username
        ? {
            id: row.created_by,
            username: row.author_username,
            role: row.author_role || 'admin',
          }
        : undefined,
    };
  }

  /**
   * List notices with audience isolation and search/filter pagination
   */
  static async getNotices(
    filters: NoticeFilters,
    requestUserRole: 'admin' | 'teacher' | 'student'
  ): Promise<PaginatedNotices> {
    const page = Math.max(1, Number(filters.page) || 1);
    const limit = Math.min(100, Math.max(1, Number(filters.limit) || 10));
    const offset = (page - 1) * limit;

    const whereClauses: string[] = [];
    const params: any[] = [];

    // RBAC audience and status isolation
    if (requestUserRole === 'teacher') {
      whereClauses.push("n.status = 'published'");
      whereClauses.push("n.target_audience IN ('all', 'teachers')");
    } else if (requestUserRole === 'student') {
      whereClauses.push("n.status = 'published'");
      whereClauses.push("n.target_audience IN ('all', 'students')");
    } else {
      // Admin filters
      if (filters.status) {
        whereClauses.push('n.status = ?');
        params.push(filters.status);
      }
    }

    if (filters.category) {
      whereClauses.push('n.category = ?');
      params.push(filters.category);
    }

    const requestedAudience = filters.target_audience || filters.audience;
    if (requestedAudience) {
      whereClauses.push('n.target_audience = ?');
      params.push(requestedAudience);
    }

    if (filters.priority) {
      whereClauses.push('n.priority = ?');
      params.push(filters.priority);
    }

    if (filters.search) {
      whereClauses.push('(n.title LIKE ? OR n.content LIKE ?)');
      params.push(`%${filters.search}%`, `%${filters.search}%`);
    }

    const whereSQL = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    // Count query
    const [countRows] = await pool.query<RowDataPacket[]>(
      `SELECT COUNT(*) as total FROM notices n ${whereSQL}`,
      params
    );
    const total = countRows[0].total;

    // Data query
    const [rows] = await pool.query<NoticeRow[]>(
      `SELECT 
        n.id, n.title, n.content, n.category, n.priority, n.target_audience, 
        n.publish_date, n.expiry_date, n.created_by, n.status, n.created_at, n.updated_at,
        u.username AS author_username, u.role AS author_role
       FROM notices n
       JOIN users u ON n.created_by = u.id
       ${whereSQL}
       ORDER BY 
        CASE n.priority WHEN 'urgent' THEN 1 WHEN 'important' THEN 2 ELSE 3 END ASC,
        n.publish_date DESC,
        n.created_at DESC
       LIMIT ? OFFSET ?`,
      [...params, limit, offset]
    );

    return {
      notices: rows.map(this.formatNotice),
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    };
  }

  /**
   * Get single notice with RBAC authorization
   */
  static async getNoticeById(
    id: number,
    requestUserRole: 'admin' | 'teacher' | 'student'
  ): Promise<Notice> {
    const [rows] = await pool.query<NoticeRow[]>(
      `SELECT 
        n.id, n.title, n.content, n.category, n.priority, n.target_audience, 
        n.publish_date, n.expiry_date, n.created_by, n.status, n.created_at, n.updated_at,
        u.username AS author_username, u.role AS author_role
       FROM notices n
       JOIN users u ON n.created_by = u.id
       WHERE n.id = ? LIMIT 1`,
      [id]
    );

    if (rows.length === 0) {
      throw new ApiError(404, 'Notice not found');
    }

    const notice = this.formatNotice(rows[0]);

    if (requestUserRole === 'teacher') {
      if (notice.status !== 'published' || !['all', 'teachers'].includes(notice.target_audience)) {
        throw new ApiError(403, 'You do not have permission to view this notice');
      }
    } else if (requestUserRole === 'student') {
      if (notice.status !== 'published' || !['all', 'students'].includes(notice.target_audience)) {
        throw new ApiError(403, 'You do not have permission to view this notice');
      }
    }

    return notice;
  }

  /**
   * Create new notice (Admin only)
   */
  static async createNotice(input: CreateNoticeInput, adminUserId: number): Promise<Notice> {
    const category = input.category || 'general';
    const targetAudience = input.target_audience || input.audience || 'all';
    const status: NoticeStatus = input.status || 'draft';
    const publishDate = status === 'published' ? (input.publish_date ? new Date(input.publish_date) : new Date()) : null;
    const expiryDate = input.expiry_date ? new Date(input.expiry_date) : null;

    const [result] = await pool.query<ResultSetHeader>(
      `INSERT INTO notices (title, content, category, priority, target_audience, publish_date, expiry_date, created_by, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        input.title.trim(),
        input.content.trim(),
        category,
        input.priority,
        targetAudience,
        publishDate,
        expiryDate,
        adminUserId,
        status,
      ]
    );

    return this.getNoticeById(result.insertId, 'admin');
  }

  /**
   * Update notice content and metadata (Admin only)
   */
  static async updateNotice(id: number, input: UpdateNoticeInput): Promise<Notice> {
    const existing = await this.getNoticeById(id, 'admin');

    const updateFields: string[] = [];
    const params: any[] = [];

    if (input.title !== undefined) {
      updateFields.push('title = ?');
      params.push(input.title.trim());
    }

    if (input.content !== undefined) {
      updateFields.push('content = ?');
      params.push(input.content.trim());
    }

    if (input.category !== undefined) {
      updateFields.push('category = ?');
      params.push(input.category);
    }

    const resolvedAudience = input.target_audience || input.audience;
    if (resolvedAudience !== undefined) {
      updateFields.push('target_audience = ?');
      params.push(resolvedAudience);
    }

    if (input.priority !== undefined) {
      updateFields.push('priority = ?');
      params.push(input.priority);
    }

    if (input.status !== undefined) {
      updateFields.push('status = ?');
      params.push(input.status);

      if (input.status === 'published' && !existing.publish_date) {
        updateFields.push('publish_date = NOW()');
      }
    }

    if (input.publish_date !== undefined) {
      updateFields.push('publish_date = ?');
      params.push(input.publish_date ? new Date(input.publish_date) : null);
    }

    if (input.expiry_date !== undefined) {
      updateFields.push('expiry_date = ?');
      params.push(input.expiry_date ? new Date(input.expiry_date) : null);
    }

    if (updateFields.length > 0) {
      params.push(id);
      await pool.query(
        `UPDATE notices SET ${updateFields.join(', ')} WHERE id = ?`,
        params
      );
    }

    return this.getNoticeById(id, 'admin');
  }

  /**
   * Update notice status (publish, archive, draft)
   */
  static async updateStatus(id: number, status: NoticeStatus): Promise<Notice> {
    const existing = await this.getNoticeById(id, 'admin');

    if (status === 'published' && !existing.publish_date) {
      await pool.query('UPDATE notices SET status = ?, publish_date = NOW() WHERE id = ?', [
        status,
        id,
      ]);
    } else {
      await pool.query('UPDATE notices SET status = ? WHERE id = ?', [status, id]);
    }

    return this.getNoticeById(id, 'admin');
  }

  /**
   * Delete notice (Admin only)
   */
  static async deleteNotice(id: number): Promise<void> {
    await this.getNoticeById(id, 'admin');
    await pool.query('DELETE FROM notices WHERE id = ?', [id]);
  }
}
