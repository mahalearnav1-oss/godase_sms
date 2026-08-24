import pool from '../config/database.js';
import { RowDataPacket } from 'mysql2';
import bcrypt from 'bcryptjs';
import {
  SystemSettings,
  AdminProfile,
  UpdateSystemSettingsInput,
} from '../models/settings.model.js';
import { ApiError } from '../utils/apiResponse.js';

export class SettingsService {
  /**
   * Get system metadata configuration
   */
  static async getSystemSettings(): Promise<SystemSettings> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT system_key, system_value FROM system_meta'
    );

    const metaMap: Record<string, string> = {};
    for (const r of rows) {
      metaMap[r.system_key] = r.system_value;
    }

    return {
      systemName: metaMap['system_name'] || 'Student Management System',
      academicYear: metaMap['current_academic_year'] || '2026-27',
      schemaVersion: metaMap['schema_version'] || '10.0.0-final-release',
    };
  }

  /**
   * Update institutional metadata (Admin only)
   */
  static async updateSystemSettings(input: UpdateSystemSettingsInput): Promise<SystemSettings> {
    if (input.systemName) {
      await pool.query(
        `INSERT INTO system_meta (system_key, system_value) 
         VALUES ('system_name', ?) 
         ON DUPLICATE KEY UPDATE system_value = VALUES(system_value)`,
        [input.systemName.trim()]
      );
    }

    if (input.academicYear) {
      await pool.query(
        `INSERT INTO system_meta (system_key, system_value) 
         VALUES ('current_academic_year', ?) 
         ON DUPLICATE KEY UPDATE system_value = VALUES(system_value)`,
        [input.academicYear.trim()]
      );
    }

    return this.getSystemSettings();
  }

  /**
   * Get current Admin profile
   */
  static async getAdminProfile(userId: number): Promise<AdminProfile> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id, username, email, role, created_at FROM users WHERE id = ? LIMIT 1',
      [userId]
    );

    if (rows.length === 0) {
      throw new ApiError(404, 'User account not found');
    }

    const u = rows[0];
    return {
      id: u.id,
      username: u.username,
      email: u.email,
      role: u.role,
      created_at: new Date(u.created_at).toISOString(),
    };
  }

  /**
   * Securely change user password using bcrypt
   */
  static async changePassword(userId: number, currentPassword: string, newPassword: string): Promise<void> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id, password_hash FROM users WHERE id = ? LIMIT 1',
      [userId]
    );

    if (rows.length === 0) {
      throw new ApiError(404, 'User account not found');
    }

    const user = rows[0];

    // Verify current password
    const isPasswordValid = await bcrypt.compare(currentPassword, user.password_hash);
    if (!isPasswordValid) {
      throw new ApiError(400, 'Current password verification failed. Please enter your valid existing password.');
    }

    // Hash new password with salt rounds = 10
    const newHash = await bcrypt.hash(newPassword, 10);

    await pool.query('UPDATE users SET password_hash = ? WHERE id = ?', [newHash, userId]);
  }
}
