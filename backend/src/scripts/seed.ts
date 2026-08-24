import mysql, { RowDataPacket, ResultSetHeader } from 'mysql2/promise';
import { config } from '../config/env.js';
import { pool, testDbConnection } from '../config/database.js';
import { UserService } from '../services/user.service.js';
import { logger } from '../utils/logger.js';

async function runSeed() {
  logger.info('Starting database migration and seeding for Task 9 (Marks & Results Module)...');

  try {
    // 1. Connect without selecting a database first to ensure DB exists
    const rootConnection = await mysql.createConnection({
      host: config.db.host,
      port: config.db.port,
      user: config.db.user,
      password: config.db.password,
    });

    logger.info(`Ensuring database '${config.db.name}' exists...`);
    await rootConnection.query(
      `CREATE DATABASE IF NOT EXISTS \`${config.db.name}\` DEFAULT CHARACTER SET utf8mb4 DEFAULT COLLATE utf8mb4_unicode_ci;`
    );
    await rootConnection.end();

    // 2. Test pool connection
    const dbStatus = await testDbConnection();
    if (!dbStatus.connected) {
      logger.error(`Database connection check failed: ${dbStatus.message}`);
      process.exit(1);
    }

    // 3. Ensure `system_meta` table exists
    await pool.query(`
      CREATE TABLE IF NOT EXISTS \`system_meta\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`system_key\` VARCHAR(100) NOT NULL UNIQUE,
        \`system_value\` VARCHAR(255) NOT NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    await pool.query(`
      INSERT INTO \`system_meta\` (\`system_key\`, \`system_value\`)
      VALUES ('schema_version', '9.0.0-marks-results')
      ON DUPLICATE KEY UPDATE \`system_value\` = '9.0.0-marks-results';
    `);

    // 4. Ensure `users` table exists
    await pool.query(`
      CREATE TABLE IF NOT EXISTS \`users\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`username\` VARCHAR(50) NOT NULL UNIQUE,
        \`email\` VARCHAR(100) NOT NULL UNIQUE,
        \`password_hash\` VARCHAR(255) NOT NULL,
        \`role\` ENUM('admin', 'teacher', 'student') NOT NULL,
        \`is_active\` BOOLEAN NOT NULL DEFAULT TRUE,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX \`idx_users_email\` (\`email\`),
        INDEX \`idx_users_username\` (\`username\`),
        INDEX \`idx_users_role\` (\`role\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 5. Ensure `students` table exists
    await pool.query(`
      CREATE TABLE IF NOT EXISTS \`students\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`user_id\` INT NOT NULL UNIQUE,
        \`student_number\` VARCHAR(50) NOT NULL UNIQUE,
        \`full_name\` VARCHAR(100) NOT NULL,
        \`date_of_birth\` DATE NOT NULL,
        \`gender\` ENUM('male', 'female', 'other') NOT NULL,
        \`phone\` VARCHAR(20) NOT NULL,
        \`address\` TEXT NULL,
        \`admission_date\` DATE NOT NULL,
        \`status\` ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT \`fk_students_user_id\` FOREIGN KEY (\`user_id\`)
          REFERENCES \`users\` (\`id\`)
          ON DELETE CASCADE
          ON UPDATE CASCADE,
        INDEX \`idx_students_user_id\` (\`user_id\`),
        INDEX \`idx_students_student_number\` (\`student_number\`),
        INDEX \`idx_students_full_name\` (\`full_name\`),
        INDEX \`idx_students_status\` (\`status\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 6. Ensure `teachers` table exists
    await pool.query(`
      CREATE TABLE IF NOT EXISTS \`teachers\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`user_id\` INT NOT NULL UNIQUE,
        \`employee_number\` VARCHAR(50) NOT NULL UNIQUE,
        \`full_name\` VARCHAR(100) NOT NULL,
        \`date_of_birth\` DATE NOT NULL,
        \`gender\` ENUM('male', 'female', 'other') NOT NULL,
        \`phone\` VARCHAR(20) NOT NULL,
        \`address\` TEXT NULL,
        \`joining_date\` DATE NOT NULL,
        \`qualification\` VARCHAR(100) NOT NULL,
        \`specialization\` VARCHAR(100) NULL,
        \`status\` ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT \`fk_teachers_user_id\` FOREIGN KEY (\`user_id\`)
          REFERENCES \`users\` (\`id\`)
          ON DELETE CASCADE
          ON UPDATE CASCADE,
        INDEX \`idx_teachers_user_id\` (\`user_id\`),
        INDEX \`idx_teachers_employee_number\` (\`employee_number\`),
        INDEX \`idx_teachers_full_name\` (\`full_name\`),
        INDEX \`idx_teachers_specialization\` (\`specialization\`),
        INDEX \`idx_teachers_status\` (\`status\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 7. Ensure `departments` table exists
    await pool.query(`
      CREATE TABLE IF NOT EXISTS \`departments\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`name\` VARCHAR(100) NOT NULL UNIQUE,
        \`code\` VARCHAR(20) NOT NULL UNIQUE,
        \`description\` TEXT NULL,
        \`status\` ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX \`idx_departments_code\` (\`code\`),
        INDEX \`idx_departments_status\` (\`status\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 8. Ensure `courses` table exists
    await pool.query(`
      CREATE TABLE IF NOT EXISTS \`courses\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`department_id\` INT NOT NULL,
        \`name\` VARCHAR(100) NOT NULL,
        \`code\` VARCHAR(20) NOT NULL UNIQUE,
        \`duration_years\` INT NOT NULL,
        \`description\` TEXT NULL,
        \`status\` ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT \`fk_courses_department_id\` FOREIGN KEY (\`department_id\`)
          REFERENCES \`departments\` (\`id\`)
          ON DELETE RESTRICT
          ON UPDATE CASCADE,
        UNIQUE KEY \`uk_courses_dept_name\` (\`department_id\`, \`name\`),
        INDEX \`idx_courses_department_id\` (\`department_id\`),
        INDEX \`idx_courses_code\` (\`code\`),
        INDEX \`idx_courses_status\` (\`status\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 9. Ensure `classes` table exists
    await pool.query(`
      CREATE TABLE IF NOT EXISTS \`classes\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`course_id\` INT NOT NULL,
        \`name\` VARCHAR(100) NOT NULL,
        \`academic_year\` VARCHAR(20) NOT NULL,
        \`semester\` INT NOT NULL,
        \`division\` VARCHAR(10) NOT NULL,
        \`status\` ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT \`fk_classes_course_id\` FOREIGN KEY (\`course_id\`)
          REFERENCES \`courses\` (\`id\`)
          ON DELETE RESTRICT
          ON UPDATE CASCADE,
        UNIQUE KEY \`uk_classes_combination\` (\`course_id\`, \`academic_year\`, \`semester\`, \`division\`),
        INDEX \`idx_classes_course_id\` (\`course_id\`),
        INDEX \`idx_classes_academic_year\` (\`academic_year\`),
        INDEX \`idx_classes_semester\` (\`semester\`),
        INDEX \`idx_classes_status\` (\`status\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 10. Ensure `subjects` table exists
    await pool.query(`
      CREATE TABLE IF NOT EXISTS \`subjects\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`name\` VARCHAR(100) NOT NULL,
        \`code\` VARCHAR(20) NOT NULL UNIQUE,
        \`credits\` INT NOT NULL,
        \`subject_type\` ENUM('theory', 'practical', 'elective') NOT NULL DEFAULT 'theory',
        \`status\` ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        INDEX \`idx_subjects_code\` (\`code\`),
        INDEX \`idx_subjects_type\` (\`subject_type\`),
        INDEX \`idx_subjects_status\` (\`status\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 11. Ensure `teacher_subjects` table exists
    await pool.query(`
      CREATE TABLE IF NOT EXISTS \`teacher_subjects\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`teacher_id\` INT NOT NULL,
        \`subject_id\` INT NOT NULL,
        \`class_id\` INT NOT NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        CONSTRAINT \`fk_ts_teacher_id\` FOREIGN KEY (\`teacher_id\`)
          REFERENCES \`teachers\` (\`id\`)
          ON DELETE CASCADE
          ON UPDATE CASCADE,
        CONSTRAINT \`fk_ts_subject_id\` FOREIGN KEY (\`subject_id\`)
          REFERENCES \`subjects\` (\`id\`)
          ON DELETE CASCADE
          ON UPDATE CASCADE,
        CONSTRAINT \`fk_ts_class_id\` FOREIGN KEY (\`class_id\`)
          REFERENCES \`classes\` (\`id\`)
          ON DELETE CASCADE
          ON UPDATE CASCADE,
        UNIQUE KEY \`uk_teacher_subject_class\` (\`teacher_id\`, \`subject_id\`, \`class_id\`),
        INDEX \`idx_ts_teacher_id\` (\`teacher_id\`),
        INDEX \`idx_ts_subject_id\` (\`subject_id\`),
        INDEX \`idx_ts_class_id\` (\`class_id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 12. Ensure `student_enrollments` table exists (Task 7)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS \`student_enrollments\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`student_id\` INT NOT NULL,
        \`class_id\` INT NOT NULL,
        \`academic_year\` VARCHAR(20) NOT NULL,
        \`enrollment_date\` DATE NOT NULL,
        \`status\` ENUM('active', 'completed', 'cancelled') NOT NULL DEFAULT 'active',
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT \`fk_se_student_id\` FOREIGN KEY (\`student_id\`)
          REFERENCES \`students\` (\`id\`)
          ON DELETE RESTRICT
          ON UPDATE CASCADE,
        CONSTRAINT \`fk_se_class_id\` FOREIGN KEY (\`class_id\`)
          REFERENCES \`classes\` (\`id\`)
          ON DELETE RESTRICT
          ON UPDATE CASCADE,
        INDEX \`idx_se_student_id\` (\`student_id\`),
        INDEX \`idx_se_class_id\` (\`class_id\`),
        INDEX \`idx_se_status\` (\`status\`),
        INDEX \`idx_se_academic_year\` (\`academic_year\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 13. Ensure `attendance` table exists (Task 8)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS \`attendance\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`student_id\` INT NOT NULL,
        \`class_id\` INT NOT NULL,
        \`subject_id\` INT NOT NULL,
        \`attendance_date\` DATE NOT NULL,
        \`status\` ENUM('present', 'absent', 'late') NOT NULL DEFAULT 'present',
        \`remarks\` VARCHAR(255) NULL,
        \`marked_by\` INT NOT NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT \`fk_att_student_id\` FOREIGN KEY (\`student_id\`)
          REFERENCES \`students\` (\`id\`)
          ON DELETE RESTRICT
          ON UPDATE CASCADE,
        CONSTRAINT \`fk_att_class_id\` FOREIGN KEY (\`class_id\`)
          REFERENCES \`classes\` (\`id\`)
          ON DELETE RESTRICT
          ON UPDATE CASCADE,
        CONSTRAINT \`fk_att_subject_id\` FOREIGN KEY (\`subject_id\`)
          REFERENCES \`subjects\` (\`id\`)
          ON DELETE RESTRICT
          ON UPDATE CASCADE,
        CONSTRAINT \`fk_att_marked_by\` FOREIGN KEY (\`marked_by\`)
          REFERENCES \`users\` (\`id\`)
          ON DELETE RESTRICT
          ON UPDATE CASCADE,
        UNIQUE KEY \`uk_attendance_record\` (\`student_id\`, \`class_id\`, \`subject_id\`, \`attendance_date\`),
        INDEX \`idx_att_student_id\` (\`student_id\`),
        INDEX \`idx_att_class_id\` (\`class_id\`),
        INDEX \`idx_att_subject_id\` (\`subject_id\`),
        INDEX \`idx_att_date\` (\`attendance_date\`),
        INDEX \`idx_att_status\` (\`status\`),
        INDEX \`idx_att_class_sub_date\` (\`class_id\`, \`subject_id\`, \`attendance_date\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 14. Ensure `exams` table exists (Task 9)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS \`exams\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`name\` VARCHAR(150) NOT NULL,
        \`academic_year\` VARCHAR(20) NOT NULL,
        \`class_id\` INT NOT NULL,
        \`exam_type\` ENUM('unit_test', 'midterm', 'final', 'practical', 'internal') NOT NULL DEFAULT 'midterm',
        \`start_date\` DATE NOT NULL,
        \`end_date\` DATE NOT NULL,
        \`status\` ENUM('draft', 'published', 'completed') NOT NULL DEFAULT 'draft',
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT \`fk_exams_class_id\` FOREIGN KEY (\`class_id\`)
          REFERENCES \`classes\` (\`id\`)
          ON DELETE RESTRICT
          ON UPDATE CASCADE,
        INDEX \`idx_exams_class_id\` (\`class_id\`),
        INDEX \`idx_exams_academic_year\` (\`academic_year\`),
        INDEX \`idx_exams_type\` (\`exam_type\`),
        INDEX \`idx_exams_status\` (\`status\`),
        INDEX \`idx_exams_dates\` (\`start_date\`, \`end_date\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 15. Ensure `exam_subjects` table exists (Task 9)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS \`exam_subjects\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`exam_id\` INT NOT NULL,
        \`subject_id\` INT NOT NULL,
        \`max_marks\` DECIMAL(5,2) NOT NULL DEFAULT 100.00,
        \`passing_marks\` DECIMAL(5,2) NOT NULL DEFAULT 40.00,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT \`fk_es_exam_id\` FOREIGN KEY (\`exam_id\`)
          REFERENCES \`exams\` (\`id\`)
          ON DELETE CASCADE
          ON UPDATE CASCADE,
        CONSTRAINT \`fk_es_subject_id\` FOREIGN KEY (\`subject_id\`)
          REFERENCES \`subjects\` (\`id\`)
          ON DELETE RESTRICT
          ON UPDATE CASCADE,
        UNIQUE KEY \`uk_exam_subject\` (\`exam_id\`, \`subject_id\`),
        INDEX \`idx_es_exam_id\` (\`exam_id\`),
        INDEX \`idx_es_subject_id\` (\`subject_id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 16. Ensure `student_marks` table exists (Task 9)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS \`student_marks\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`exam_id\` INT NOT NULL,
        \`student_id\` INT NOT NULL,
        \`subject_id\` INT NOT NULL,
        \`marks_obtained\` DECIMAL(5,2) NOT NULL,
        \`remarks\` VARCHAR(255) NULL,
        \`entered_by\` INT NOT NULL,
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT \`fk_sm_exam_id\` FOREIGN KEY (\`exam_id\`)
          REFERENCES \`exams\` (\`id\`)
          ON DELETE RESTRICT
          ON UPDATE CASCADE,
        CONSTRAINT \`fk_sm_student_id\` FOREIGN KEY (\`student_id\`)
          REFERENCES \`students\` (\`id\`)
          ON DELETE RESTRICT
          ON UPDATE CASCADE,
        CONSTRAINT \`fk_sm_subject_id\` FOREIGN KEY (\`subject_id\`)
          REFERENCES \`subjects\` (\`id\`)
          ON DELETE RESTRICT
          ON UPDATE CASCADE,
        CONSTRAINT \`fk_sm_entered_by\` FOREIGN KEY (\`entered_by\`)
          REFERENCES \`users\` (\`id\`)
          ON DELETE RESTRICT
          ON UPDATE CASCADE,
        UNIQUE KEY \`uk_exam_student_subject\` (\`exam_id\`, \`student_id\`, \`subject_id\`),
        INDEX \`idx_sm_exam_id\` (\`exam_id\`),
        INDEX \`idx_sm_student_id\` (\`student_id\`),
        INDEX \`idx_sm_subject_id\` (\`subject_id\`),
        INDEX \`idx_sm_exam_subject\` (\`exam_id\`, \`subject_id\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 17. Ensure `timetables` table exists (Task 10)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS \`timetables\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`class_id\` INT NOT NULL,
        \`subject_id\` INT NOT NULL,
        \`teacher_id\` INT NOT NULL,
        \`day_of_week\` ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday') NOT NULL,
        \`start_time\` TIME NOT NULL,
        \`end_time\` TIME NOT NULL,
        \`room\` VARCHAR(50) NOT NULL,
        \`status\` ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT \`fk_tt_class_id\` FOREIGN KEY (\`class_id\`)
          REFERENCES \`classes\` (\`id\`)
          ON DELETE RESTRICT
          ON UPDATE CASCADE,
        CONSTRAINT \`fk_tt_subject_id\` FOREIGN KEY (\`subject_id\`)
          REFERENCES \`subjects\` (\`id\`)
          ON DELETE RESTRICT
          ON UPDATE CASCADE,
        CONSTRAINT \`fk_tt_teacher_id\` FOREIGN KEY (\`teacher_id\`)
          REFERENCES \`teachers\` (\`id\`)
          ON DELETE RESTRICT
          ON UPDATE CASCADE,
        INDEX \`idx_tt_class_id\` (\`class_id\`),
        INDEX \`idx_tt_teacher_id\` (\`teacher_id\`),
        INDEX \`idx_tt_subject_id\` (\`subject_id\`),
        INDEX \`idx_tt_day_of_week\` (\`day_of_week\`),
        INDEX \`idx_tt_status\` (\`status\`),
        INDEX \`idx_tt_class_day_time\` (\`class_id\`, \`day_of_week\`, \`start_time\`, \`end_time\`),
        INDEX \`idx_tt_teacher_day_time\` (\`teacher_id\`, \`day_of_week\`, \`start_time\`, \`end_time\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // 18. Ensure `notices` table exists (Task 10)
    await pool.query(`
      CREATE TABLE IF NOT EXISTS \`notices\` (
        \`id\` INT AUTO_INCREMENT PRIMARY KEY,
        \`title\` VARCHAR(200) NOT NULL,
        \`content\` TEXT NOT NULL,
        \`category\` ENUM('general', 'academic', 'examination', 'attendance', 'event') NOT NULL DEFAULT 'general',
        \`priority\` ENUM('normal', 'important', 'urgent') NOT NULL DEFAULT 'normal',
        \`target_audience\` ENUM('all', 'students', 'teachers') NOT NULL DEFAULT 'all',
        \`publish_date\` DATETIME NULL,
        \`expiry_date\` DATETIME NULL,
        \`created_by\` INT NOT NULL,
        \`status\` ENUM('draft', 'published', 'archived') NOT NULL DEFAULT 'draft',
        \`created_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        \`updated_at\` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
        CONSTRAINT \`fk_notices_created_by\` FOREIGN KEY (\`created_by\`)
          REFERENCES \`users\` (\`id\`)
          ON DELETE RESTRICT
          ON UPDATE CASCADE,
        INDEX \`idx_notices_category\` (\`category\`),
        INDEX \`idx_notices_target_audience\` (\`target_audience\`),
        INDEX \`idx_notices_priority\` (\`priority\`),
        INDEX \`idx_notices_status\` (\`status\`),
        INDEX \`idx_notices_publish_date\` (\`publish_date\`),
        INDEX \`idx_notices_created_by\` (\`created_by\`)
      ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
    `);

    // Migration helper: If `audience` column exists instead of `target_audience`, migrate column
    try {
      const [colRows] = await pool.query<RowDataPacket[]>(
        "SHOW COLUMNS FROM `notices` LIKE 'target_audience'"
      );
      if (colRows.length === 0) {
        await pool.query(`
          ALTER TABLE \`notices\` 
          ADD COLUMN \`category\` ENUM('general', 'academic', 'examination', 'attendance', 'event') NOT NULL DEFAULT 'general' AFTER \`content\`,
          CHANGE COLUMN \`audience\` \`target_audience\` ENUM('all', 'students', 'teachers') NOT NULL DEFAULT 'all',
          CHANGE COLUMN \`published_at\` \`publish_date\` DATETIME NULL,
          ADD COLUMN \`expiry_date\` DATETIME NULL AFTER \`publish_date\`;
        `);
        logger.info('[Migration] Updated notices table columns for Task 10');
      }
    } catch (e) {
      // Columns may already be up to date
    }

    // Ensure system metadata defaults exist
    await pool.query(`
      INSERT INTO \`system_meta\` (\`system_key\`, \`system_value\`)
      VALUES 
        ('schema_version', '10.0.0-final-release'),
        ('system_name', 'Apex Institute of Technology - Student Management System'),
        ('current_academic_year', '2026-27')
      ON DUPLICATE KEY UPDATE \`system_value\` = VALUES(\`system_value\`);
    `);

    logger.info('Database schema tables verified successfully.');

    // 19. Seed default development accounts
    const result = await UserService.seedDefaultUsers();
    logger.info(result.message);

    const adminUser = await UserService.findByEmail('admin@sms.com');

    // 20. Seed student profile
    let seededStudentId: number | null = null;
    const studentUser = await UserService.findByEmail('student@sms.com');
    if (studentUser) {
      const [existingStudentRows] = await pool.query<RowDataPacket[]>(
        'SELECT id FROM students WHERE user_id = ? LIMIT 1',
        [studentUser.id]
      );
      if (existingStudentRows.length === 0) {
        const [studentResult] = await pool.query<ResultSetHeader>(
          `INSERT INTO students 
            (user_id, student_number, full_name, date_of_birth, gender, phone, address, admission_date, status)
           VALUES 
            (?, 'STU-2026-0001', 'Arnav Student', '2004-05-15', 'male', '+91 9876543210', '42 Campus Boulevard, Tech Block B', '2026-01-10', 'active')`,
          [studentUser.id]
        );
        seededStudentId = studentResult.insertId;
        logger.info('[Seed] Created student profile for student_dev (STU-2026-0001)');
      } else {
        seededStudentId = existingStudentRows[0].id;
      }
    }

    // 21. Seed teacher profile
    let seededTeacherId: number | null = null;
    const teacherUser = await UserService.findByEmail('teacher@sms.com');
    if (teacherUser) {
      const [existingTeacherRows] = await pool.query<RowDataPacket[]>(
        'SELECT id FROM teachers WHERE user_id = ? LIMIT 1',
        [teacherUser.id]
      );
      if (existingTeacherRows.length === 0) {
        const [teacherResult] = await pool.query<ResultSetHeader>(
          `INSERT INTO teachers 
            (user_id, employee_number, full_name, date_of_birth, gender, phone, address, joining_date, qualification, specialization, status)
           VALUES 
            (?, 'EMP-2026-0001', 'Prof. Sarah Jenkins', '1985-03-22', 'female', '+91 9811223344', '12 Faculty Enclave, West Wing', '2024-07-01', 'Ph.D. in Computer Science', 'Distributed Systems & AI', 'active')`,
          [teacherUser.id]
        );
        seededTeacherId = teacherResult.insertId;
        logger.info('[Seed] Created teacher profile for teacher_dev (EMP-2026-0001)');
      } else {
        seededTeacherId = existingTeacherRows[0].id;
      }
    }

    // 22. Seed default Department
    let seededDeptId: number | null = null;
    const [deptRows] = await pool.query<RowDataPacket[]>(
      "SELECT id FROM departments WHERE code = 'IT' LIMIT 1"
    );
    if (deptRows.length === 0) {
      const [deptResult] = await pool.query<ResultSetHeader>(
        `INSERT INTO departments (name, code, description, status)
         VALUES ('Information Technology', 'IT', 'Department of Information Technology and Applied Software Engineering', 'active')`
      );
      seededDeptId = deptResult.insertId;
      logger.info('[Seed] Created Department: Information Technology (IT)');
    } else {
      seededDeptId = deptRows[0].id;
    }

    // 23. Seed default Course
    let seededCourseId: number | null = null;
    if (seededDeptId) {
      const [courseRows] = await pool.query<RowDataPacket[]>(
        "SELECT id FROM courses WHERE code = 'DIT' LIMIT 1"
      );
      if (courseRows.length === 0) {
        const [courseResult] = await pool.query<ResultSetHeader>(
          `INSERT INTO courses (department_id, name, code, duration_years, description, status)
           VALUES (?, 'Diploma in Information Technology', 'DIT', 3, 'Comprehensive curriculum covering Software Engineering, Databases, and Web Systems', 'active')`,
          [seededDeptId]
        );
        seededCourseId = courseResult.insertId;
        logger.info('[Seed] Created Course: Diploma in Information Technology (DIT)');
      } else {
        seededCourseId = courseRows[0].id;
      }
    }

    // 24. Seed default Class
    let seededClassId: number | null = null;
    if (seededCourseId) {
      const [classRows] = await pool.query<RowDataPacket[]>(
        "SELECT id FROM classes WHERE course_id = ? AND academic_year = '2026-27' AND semester = 3 AND division = 'A' LIMIT 1",
        [seededCourseId]
      );
      if (classRows.length === 0) {
        const [classResult] = await pool.query<ResultSetHeader>(
          `INSERT INTO classes (course_id, name, academic_year, semester, division, status)
           VALUES (?, 'SY-IT-A', '2026-27', 3, 'A', 'active')`,
          [seededCourseId]
        );
        seededClassId = classResult.insertId;
        logger.info('[Seed] Created Class: SY-IT-A (2026-27, Sem 3, Div A)');
      } else {
        seededClassId = classRows[0].id;
      }
    }

    // 25. Seed default Subject
    let seededSubjectId: number | null = null;
    const [subRows] = await pool.query<RowDataPacket[]>(
      "SELECT id FROM subjects WHERE code = 'IT301' LIMIT 1"
    );
    if (subRows.length === 0) {
      const [subResult] = await pool.query<ResultSetHeader>(
        `INSERT INTO subjects (name, code, credits, subject_type, status)
         VALUES ('Database Management Systems', 'IT301', 4, 'theory', 'active')`
      );
      seededSubjectId = subResult.insertId;
      logger.info('[Seed] Created Subject: Database Management Systems (IT301)');
    } else {
      seededSubjectId = subRows[0].id;
    }

    // 26. Seed default Teacher-Subject-Class Assignment
    if (seededTeacherId && seededSubjectId && seededClassId) {
      const [assignRows] = await pool.query<RowDataPacket[]>(
        'SELECT id FROM teacher_subjects WHERE teacher_id = ? AND subject_id = ? AND class_id = ? LIMIT 1',
        [seededTeacherId, seededSubjectId, seededClassId]
      );
      if (assignRows.length === 0) {
        await pool.query(
          `INSERT INTO teacher_subjects (teacher_id, subject_id, class_id)
           VALUES (?, ?, ?)`,
          [seededTeacherId, seededSubjectId, seededClassId]
        );
        logger.info('[Seed] Created Teacher Assignment: Prof. Sarah Jenkins -> IT301 -> SY-IT-A');
      }
    }

    // 27. Seed default Student Enrollment (Task 7)
    if (seededStudentId && seededClassId) {
      const [enrollRows] = await pool.query<RowDataPacket[]>(
        "SELECT id FROM student_enrollments WHERE student_id = ? AND status = 'active' LIMIT 1",
        [seededStudentId]
      );
      if (enrollRows.length === 0) {
        await pool.query(
          `INSERT INTO student_enrollments (student_id, class_id, academic_year, enrollment_date, status)
           VALUES (?, ?, '2026-27', '2026-06-15', 'active')`,
          [seededStudentId, seededClassId]
        );
        logger.info('[Seed] Created Student Enrollment: Arnav Student -> SY-IT-A (2026-27, active)');
      }
    }

    // 28. Seed default Attendance records (Task 8)
    if (seededStudentId && seededClassId && seededSubjectId && teacherUser) {
      const sampleDate = '2026-08-24';
      const [attRows] = await pool.query<RowDataPacket[]>(
        'SELECT id FROM attendance WHERE student_id = ? AND class_id = ? AND subject_id = ? AND attendance_date = ? LIMIT 1',
        [seededStudentId, seededClassId, seededSubjectId, sampleDate]
      );
      if (attRows.length === 0) {
        await pool.query(
          `INSERT INTO attendance (student_id, class_id, subject_id, attendance_date, status, remarks, marked_by)
           VALUES (?, ?, ?, ?, 'present', 'Regular lecture attendance', ?)`,
          [seededStudentId, seededClassId, seededSubjectId, sampleDate, teacherUser.id]
        );
        logger.info(`[Seed] Created Attendance record for Arnav Student on ${sampleDate} (Present)`);
      }
    }

    // 29. Seed default Exam, Exam Subject, and Student Marks (Task 9)
    if (seededClassId && seededSubjectId && seededStudentId && teacherUser) {
      let seededExamId: number | null = null;
      const [examRows] = await pool.query<RowDataPacket[]>(
        "SELECT id FROM exams WHERE class_id = ? AND name = 'Mid Term Examination 2026' LIMIT 1",
        [seededClassId]
      );
      if (examRows.length === 0) {
        const [examResult] = await pool.query<ResultSetHeader>(
          `INSERT INTO exams (name, academic_year, class_id, exam_type, start_date, end_date, status)
           VALUES ('Mid Term Examination 2026', '2026-27', ?, 'midterm', '2026-09-10', '2026-09-20', 'published')`,
          [seededClassId]
        );
        seededExamId = examResult.insertId;
        logger.info('[Seed] Created Exam: Mid Term Examination 2026 (Published)');
      } else {
        seededExamId = examRows[0].id;
      }

      if (seededExamId) {
        // Seed Exam Subject
        const [esRows] = await pool.query<RowDataPacket[]>(
          'SELECT id FROM exam_subjects WHERE exam_id = ? AND subject_id = ? LIMIT 1',
          [seededExamId, seededSubjectId]
        );
        if (esRows.length === 0) {
          await pool.query(
            `INSERT INTO exam_subjects (exam_id, subject_id, max_marks, passing_marks)
             VALUES (?, ?, 100.00, 40.00)`,
            [seededExamId, seededSubjectId]
          );
          logger.info('[Seed] Added Exam Subject: IT301 to Mid Term (Max 100, Pass 40)');
        }

        // Seed Student Mark
        const [markRows] = await pool.query<RowDataPacket[]>(
          'SELECT id FROM student_marks WHERE exam_id = ? AND student_id = ? AND subject_id = ? LIMIT 1',
          [seededExamId, seededStudentId, seededSubjectId]
        );
        if (markRows.length === 0) {
          await pool.query(
            `INSERT INTO student_marks (exam_id, student_id, subject_id, marks_obtained, remarks, entered_by)
             VALUES (?, ?, ?, 85.50, 'Excellent performance in queries', ?)`,
            [seededExamId, seededStudentId, seededSubjectId, teacherUser.id]
          );
          logger.info('[Seed] Recorded Student Marks for Arnav Student: 85.5/100 (Grade A)');
        }
      }
    }

    // 30. Seed default Timetable Slot (Task 10)
    if (seededClassId && seededSubjectId && seededTeacherId) {
      const [ttRows] = await pool.query<RowDataPacket[]>(
        'SELECT id FROM timetables WHERE class_id = ? AND day_of_week = "Monday" AND start_time = "10:00:00" LIMIT 1',
        [seededClassId]
      );
      if (ttRows.length === 0) {
        await pool.query(
          `INSERT INTO timetables (class_id, subject_id, teacher_id, day_of_week, start_time, end_time, room, status)
           VALUES (?, ?, ?, 'Monday', '10:00:00', '11:00:00', 'Room 204', 'active')`,
          [seededClassId, seededSubjectId, seededTeacherId]
        );
        logger.info('[Seed] Created Timetable Slot: SY-IT-A -> IT301 -> Prof. Sarah Jenkins (Mon 10:00-11:00 Room 204)');
      }
    }

    // 31. Seed default Notices (Task 10)
    if (adminUser) {
      const sampleNotices = [
        {
          title: 'Welcome to Academic Year 2026-27',
          content: 'The new academic semester commences on 1st July 2026. All students and faculty are requested to review updated schedules.',
          category: 'academic',
          priority: 'important',
          target_audience: 'all',
          status: 'published',
        },
        {
          title: 'Faculty Assessment & Curriculum Review',
          content: 'A departmental review meeting for all teaching faculty will be conducted in Conference Room B on Friday at 3:00 PM.',
          category: 'general',
          priority: 'urgent',
          target_audience: 'teachers',
          status: 'published',
        },
        {
          title: 'Midterm Examination Schedule Release',
          content: 'Midterm examinations for all engineering and diploma cohorts will start from September 10. Check the exam portal for subject schedules.',
          category: 'examination',
          priority: 'important',
          target_audience: 'students',
          status: 'published',
        },
        {
          title: 'Mandatory Minimum Attendance Requirement Notice',
          content: 'Students are reminded that minimum 75% attendance is required per subject to appear in end-semester evaluations.',
          category: 'attendance',
          priority: 'important',
          target_audience: 'students',
          status: 'published',
        },
        {
          title: 'Annual Campus Technical Fest & Hackathon 2026',
          content: 'Registrations are now open for HackTech 2026! Form teams and register with your department coordinator before next Friday.',
          category: 'event',
          priority: 'normal',
          target_audience: 'all',
          status: 'published',
        },
        {
          title: 'Campus Infrastructure Maintenance (Draft)',
          content: 'Scheduled power and server maintenance will take place this Sunday from 8:00 AM to 12:00 PM.',
          category: 'general',
          priority: 'normal',
          target_audience: 'all',
          status: 'draft',
        },
      ];

      for (const n of sampleNotices) {
        const [nRows] = await pool.query<RowDataPacket[]>(
          'SELECT id FROM notices WHERE title = ? LIMIT 1',
          [n.title]
        );
        if (nRows.length === 0) {
          await pool.query(
            `INSERT INTO notices (title, content, category, priority, target_audience, created_by, publish_date, status)
             VALUES (?, ?, ?, ?, ?, ?, ${n.status === 'published' ? 'NOW()' : 'NULL'}, ?)`,
            [n.title, n.content, n.category, n.priority, n.target_audience, adminUser.id, n.status]
          );
          logger.info(`[Seed] Created Notice: "${n.title}" (${n.category}, ${n.target_audience}, ${n.status})`);
        }
      }
    }

    logger.info('===================================================');
    logger.info('✅ Final Task 10 Database & Seeding Completed Successfully!');
    logger.info('===================================================');

    await pool.end();
    process.exit(0);
  } catch (error: any) {
    logger.error('Seeding encountered an error:', error);
    await pool.end();
    process.exit(1);
  }
}

runSeed();
