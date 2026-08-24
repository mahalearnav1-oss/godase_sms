import { RowDataPacket } from 'mysql2';
import { pool } from '../config/database.js';

export interface AdminDashboardStats {
  students: number;
  teachers: number;
  courses: number;
  classes: number;
}

export class DashboardService {
  /**
   * Fetches real counts from the database for the Admin Dashboard
   */
  public static async getAdminStats(): Promise<AdminDashboardStats> {
    let studentCount = 0;
    let teacherCount = 0;
    let courseCount = 0;
    let classCount = 0;

    // 1. Query active students count from students table
    try {
      const [studentTables] = await pool.query<RowDataPacket[]>(
        "SHOW TABLES LIKE 'students'"
      );
      if (studentTables.length > 0) {
        const [studentRows] = await pool.query<RowDataPacket[]>(
          "SELECT COUNT(*) as count FROM students WHERE status = 'active'"
        );
        studentCount = Number(studentRows[0]?.count) || 0;
      } else {
        const [userRows] = await pool.query<RowDataPacket[]>(
          "SELECT COUNT(*) as count FROM users WHERE role = 'student' AND is_active = 1"
        );
        studentCount = Number(userRows[0]?.count) || 0;
      }
    } catch {
      studentCount = 0;
    }

    // 2. Query active teachers count from teachers table
    try {
      const [teacherTables] = await pool.query<RowDataPacket[]>(
        "SHOW TABLES LIKE 'teachers'"
      );
      if (teacherTables.length > 0) {
        const [teacherRows] = await pool.query<RowDataPacket[]>(
          "SELECT COUNT(*) as count FROM teachers WHERE status = 'active'"
        );
        teacherCount = Number(teacherRows[0]?.count) || 0;
      } else {
        const [userRows] = await pool.query<RowDataPacket[]>(
          "SELECT COUNT(*) as count FROM users WHERE role = 'teacher' AND is_active = 1"
        );
        teacherCount = Number(userRows[0]?.count) || 0;
      }
    } catch {
      teacherCount = 0;
    }

    // 3. Query active courses count from courses table
    try {
      const [courseTables] = await pool.query<RowDataPacket[]>(
        "SHOW TABLES LIKE 'courses'"
      );
      if (courseTables.length > 0) {
        const [courseRows] = await pool.query<RowDataPacket[]>(
          "SELECT COUNT(*) as count FROM courses WHERE status = 'active'"
        );
        courseCount = Number(courseRows[0]?.count) || 0;
      }
    } catch {
      courseCount = 0;
    }

    // 4. Query active classes count from classes table
    try {
      const [classTables] = await pool.query<RowDataPacket[]>(
        "SHOW TABLES LIKE 'classes'"
      );
      if (classTables.length > 0) {
        const [classRows] = await pool.query<RowDataPacket[]>(
          "SELECT COUNT(*) as count FROM classes WHERE status = 'active'"
        );
        classCount = Number(classRows[0]?.count) || 0;
      }
    } catch {
      classCount = 0;
    }

    return {
      students: studentCount,
      teachers: teacherCount,
      courses: courseCount,
      classes: classCount,
    };
  }
}
