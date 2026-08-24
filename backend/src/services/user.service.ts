import { RowDataPacket, ResultSetHeader } from 'mysql2';
import { pool } from '../config/database.js';
import { User, UserRole, sanitizeUser, SafeUser } from '../models/user.model.js';
import { hashPassword } from '../utils/auth.utils.js';
import { logger } from '../utils/logger.js';

export class UserService {
  /**
   * Find user by email address
   */
  public static async findByEmail(email: string): Promise<User | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id, username, email, password_hash, role, is_active, created_at, updated_at FROM users WHERE email = ? LIMIT 1',
      [email.toLowerCase().trim()]
    );

    if (rows.length === 0) {
      return null;
    }

    return rows[0] as User;
  }

  /**
   * Find safe user by ID
   */
  public static async findById(id: number): Promise<SafeUser | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id, username, email, password_hash, role, is_active, created_at, updated_at FROM users WHERE id = ? LIMIT 1',
      [id]
    );

    if (rows.length === 0) {
      return null;
    }

    return sanitizeUser(rows[0] as User);
  }

  /**
   * Find user by username
   */
  public static async findByUsername(username: string): Promise<User | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id, username, email, password_hash, role, is_active, created_at, updated_at FROM users WHERE username = ? LIMIT 1',
      [username.trim()]
    );

    if (rows.length === 0) {
      return null;
    }

    return rows[0] as User;
  }

  /**
   * Create a new user with hashed password
   */
  public static async createUser(
    username: string,
    email: string,
    plainPassword: string,
    role: UserRole
  ): Promise<SafeUser> {
    const passwordHash = await hashPassword(plainPassword);

    const [result] = await pool.query<ResultSetHeader>(
      'INSERT INTO users (username, email, password_hash, role, is_active) VALUES (?, ?, ?, ?, 1)',
      [username.trim(), email.toLowerCase().trim(), passwordHash, role]
    );

    const createdUser = await this.findById(result.insertId);
    if (!createdUser) {
      throw new Error('Failed to retrieve newly created user');
    }

    return createdUser;
  }

  /**
   * Seed the default development accounts for Admin, Teacher, and Student
   */
  public static async seedDefaultUsers(): Promise<{ seededCount: number; message: string }> {
    const defaultAccounts: Array<{
      username: string;
      email: string;
      password: string;
      role: UserRole;
    }> = [
      {
        username: 'admin_dev',
        email: 'admin@sms.com',
        password: 'Admin@123',
        role: 'admin',
      },
      {
        username: 'teacher_dev',
        email: 'teacher@sms.com',
        password: 'Teacher@123',
        role: 'teacher',
      },
      {
        username: 'student_dev',
        email: 'student@sms.com',
        password: 'Student@123',
        role: 'student',
      },
    ];

    let seededCount = 0;

    for (const account of defaultAccounts) {
      const existingUser = await this.findByEmail(account.email);
      if (!existingUser) {
        await this.createUser(
          account.username,
          account.email,
          account.password,
          account.role
        );
        logger.info(`[Seed] Created dev account: ${account.email} (${account.role})`);
        seededCount++;
      } else {
        logger.info(`[Seed] Account already exists: ${account.email} (${account.role})`);
      }
    }

    return {
      seededCount,
      message: `Database seeding completed. ${seededCount} new account(s) inserted.`,
    };
  }
}
