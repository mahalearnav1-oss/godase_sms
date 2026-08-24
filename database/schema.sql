-- ==============================================================================
-- Student Management System - Database Initialization Script
-- ==============================================================================

-- Create database if not exists
CREATE DATABASE IF NOT EXISTS `student_management_db`
  DEFAULT CHARACTER SET utf8mb4
  DEFAULT COLLATE utf8mb4_unicode_ci;

USE `student_management_db`;

-- 1. System Metadata Table (Task 1 Foundation)
CREATE TABLE IF NOT EXISTS `system_meta` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `system_key` VARCHAR(100) NOT NULL UNIQUE,
  `system_value` VARCHAR(255) NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

INSERT INTO `system_meta` (`system_key`, `system_value`)
VALUES 
  ('schema_version', '10.0.0-final-release'),
  ('system_name', 'Apex Institute of Technology - Student Management System'),
  ('current_academic_year', '2026-27')
ON DUPLICATE KEY UPDATE `system_value` = VALUES(`system_value`);

-- 2. Users & Authentication Table (Task 2 Foundation)
CREATE TABLE IF NOT EXISTS `users` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `username` VARCHAR(50) NOT NULL UNIQUE,
  `email` VARCHAR(100) NOT NULL UNIQUE,
  `password_hash` VARCHAR(255) NOT NULL,
  `role` ENUM('admin', 'teacher', 'student') NOT NULL,
  `is_active` BOOLEAN NOT NULL DEFAULT TRUE,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_users_email` (`email`),
  INDEX `idx_users_username` (`username`),
  INDEX `idx_users_role` (`role`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 3. Students Table (Task 4 Student Management Module)
CREATE TABLE IF NOT EXISTS `students` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL UNIQUE,
  `student_number` VARCHAR(50) NOT NULL UNIQUE,
  `full_name` VARCHAR(100) NOT NULL,
  `date_of_birth` DATE NOT NULL,
  `gender` ENUM('male', 'female', 'other') NOT NULL,
  `phone` VARCHAR(20) NOT NULL,
  `address` TEXT NULL,
  `admission_date` DATE NOT NULL,
  `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_students_user_id` FOREIGN KEY (`user_id`)
    REFERENCES `users` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  INDEX `idx_students_user_id` (`user_id`),
  INDEX `idx_students_student_number` (`student_number`),
  INDEX `idx_students_full_name` (`full_name`),
  INDEX `idx_students_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 4. Teachers Table (Task 5 Teacher Management Module)
CREATE TABLE IF NOT EXISTS `teachers` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `user_id` INT NOT NULL UNIQUE,
  `employee_number` VARCHAR(50) NOT NULL UNIQUE,
  `full_name` VARCHAR(100) NOT NULL,
  `date_of_birth` DATE NOT NULL,
  `gender` ENUM('male', 'female', 'other') NOT NULL,
  `phone` VARCHAR(20) NOT NULL,
  `address` TEXT NULL,
  `joining_date` DATE NOT NULL,
  `qualification` VARCHAR(100) NOT NULL,
  `specialization` VARCHAR(100) NULL,
  `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_teachers_user_id` FOREIGN KEY (`user_id`)
    REFERENCES `users` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  INDEX `idx_teachers_user_id` (`user_id`),
  INDEX `idx_teachers_employee_number` (`employee_number`),
  INDEX `idx_teachers_full_name` (`full_name`),
  INDEX `idx_teachers_specialization` (`specialization`),
  INDEX `idx_teachers_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 5. Departments Table (Task 6 Academic Structure)
CREATE TABLE IF NOT EXISTS `departments` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL UNIQUE,
  `code` VARCHAR(20) NOT NULL UNIQUE,
  `description` TEXT NULL,
  `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_departments_code` (`code`),
  INDEX `idx_departments_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 6. Courses Table (Task 6 Academic Structure)
CREATE TABLE IF NOT EXISTS `courses` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `department_id` INT NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `code` VARCHAR(20) NOT NULL UNIQUE,
  `duration_years` INT NOT NULL,
  `description` TEXT NULL,
  `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_courses_department_id` FOREIGN KEY (`department_id`)
    REFERENCES `departments` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  UNIQUE KEY `uk_courses_dept_name` (`department_id`, `name`),
  INDEX `idx_courses_department_id` (`department_id`),
  INDEX `idx_courses_code` (`code`),
  INDEX `idx_courses_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 7. Classes / Divisions Table (Task 6 Academic Structure)
CREATE TABLE IF NOT EXISTS `classes` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `course_id` INT NOT NULL,
  `name` VARCHAR(100) NOT NULL,
  `academic_year` VARCHAR(20) NOT NULL,
  `semester` INT NOT NULL,
  `division` VARCHAR(10) NOT NULL,
  `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_classes_course_id` FOREIGN KEY (`course_id`)
    REFERENCES `courses` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  UNIQUE KEY `uk_classes_combination` (`course_id`, `academic_year`, `semester`, `division`),
  INDEX `idx_classes_course_id` (`course_id`),
  INDEX `idx_classes_academic_year` (`academic_year`),
  INDEX `idx_classes_semester` (`semester`),
  INDEX `idx_classes_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 8. Subjects Table (Task 6 Academic Structure)
CREATE TABLE IF NOT EXISTS `subjects` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(100) NOT NULL,
  `code` VARCHAR(20) NOT NULL UNIQUE,
  `credits` INT NOT NULL,
  `subject_type` ENUM('theory', 'practical', 'elective') NOT NULL DEFAULT 'theory',
  `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX `idx_subjects_code` (`code`),
  INDEX `idx_subjects_type` (`subject_type`),
  INDEX `idx_subjects_status` (`status`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 9. Teacher Assignments Table (Task 6 Academic Structure)
CREATE TABLE IF NOT EXISTS `teacher_subjects` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `teacher_id` INT NOT NULL,
  `subject_id` INT NOT NULL,
  `class_id` INT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT `fk_ts_teacher_id` FOREIGN KEY (`teacher_id`)
    REFERENCES `teachers` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_ts_subject_id` FOREIGN KEY (`subject_id`)
    REFERENCES `subjects` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_ts_class_id` FOREIGN KEY (`class_id`)
    REFERENCES `classes` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  UNIQUE KEY `uk_teacher_subject_class` (`teacher_id`, `subject_id`, `class_id`),
  INDEX `idx_ts_teacher_id` (`teacher_id`),
  INDEX `idx_ts_subject_id` (`subject_id`),
  INDEX `idx_ts_class_id` (`class_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 10. Student Enrollments Table (Task 7 Student Enrollment Module)
CREATE TABLE IF NOT EXISTS `student_enrollments` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `student_id` INT NOT NULL,
  `class_id` INT NOT NULL,
  `academic_year` VARCHAR(20) NOT NULL,
  `enrollment_date` DATE NOT NULL,
  `status` ENUM('active', 'completed', 'cancelled') NOT NULL DEFAULT 'active',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_se_student_id` FOREIGN KEY (`student_id`)
    REFERENCES `students` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  CONSTRAINT `fk_se_class_id` FOREIGN KEY (`class_id`)
    REFERENCES `classes` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  INDEX `idx_se_student_id` (`student_id`),
  INDEX `idx_se_class_id` (`class_id`),
  INDEX `idx_se_status` (`status`),
  INDEX `idx_se_academic_year` (`academic_year`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 11. Attendance Table (Task 8 Attendance Management Module)
CREATE TABLE IF NOT EXISTS `attendance` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `student_id` INT NOT NULL,
  `class_id` INT NOT NULL,
  `subject_id` INT NOT NULL,
  `attendance_date` DATE NOT NULL,
  `status` ENUM('present', 'absent', 'late') NOT NULL DEFAULT 'present',
  `remarks` VARCHAR(255) NULL,
  `marked_by` INT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_att_student_id` FOREIGN KEY (`student_id`)
    REFERENCES `students` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  CONSTRAINT `fk_att_class_id` FOREIGN KEY (`class_id`)
    REFERENCES `classes` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  CONSTRAINT `fk_att_subject_id` FOREIGN KEY (`subject_id`)
    REFERENCES `subjects` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  CONSTRAINT `fk_att_marked_by` FOREIGN KEY (`marked_by`)
    REFERENCES `users` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  UNIQUE KEY `uk_attendance_record` (`student_id`, `class_id`, `subject_id`, `attendance_date`),
  INDEX `idx_att_student_id` (`student_id`),
  INDEX `idx_att_class_id` (`class_id`),
  INDEX `idx_att_subject_id` (`subject_id`),
  INDEX `idx_att_date` (`attendance_date`),
  INDEX `idx_att_status` (`status`),
  INDEX `idx_att_class_sub_date` (`class_id`, `subject_id`, `attendance_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 12. Exams Table (Task 9 Marks & Results Module)
CREATE TABLE IF NOT EXISTS `exams` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `name` VARCHAR(150) NOT NULL,
  `academic_year` VARCHAR(20) NOT NULL,
  `class_id` INT NOT NULL,
  `exam_type` ENUM('unit_test', 'midterm', 'final', 'practical', 'internal') NOT NULL DEFAULT 'midterm',
  `start_date` DATE NOT NULL,
  `end_date` DATE NOT NULL,
  `status` ENUM('draft', 'published', 'completed') NOT NULL DEFAULT 'draft',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_exams_class_id` FOREIGN KEY (`class_id`)
    REFERENCES `classes` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  INDEX `idx_exams_class_id` (`class_id`),
  INDEX `idx_exams_academic_year` (`academic_year`),
  INDEX `idx_exams_type` (`exam_type`),
  INDEX `idx_exams_status` (`status`),
  INDEX `idx_exams_dates` (`start_date`, `end_date`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 13. Exam Subjects Table (Task 9 Marks & Results Module)
CREATE TABLE IF NOT EXISTS `exam_subjects` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `exam_id` INT NOT NULL,
  `subject_id` INT NOT NULL,
  `max_marks` DECIMAL(5,2) NOT NULL DEFAULT 100.00,
  `passing_marks` DECIMAL(5,2) NOT NULL DEFAULT 40.00,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_es_exam_id` FOREIGN KEY (`exam_id`)
    REFERENCES `exams` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_es_subject_id` FOREIGN KEY (`subject_id`)
    REFERENCES `subjects` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  UNIQUE KEY `uk_exam_subject` (`exam_id`, `subject_id`),
  INDEX `idx_es_exam_id` (`exam_id`),
  INDEX `idx_es_subject_id` (`subject_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 14. Student Marks Table (Task 9 Marks & Results Module)
CREATE TABLE IF NOT EXISTS `student_marks` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `exam_id` INT NOT NULL,
  `student_id` INT NOT NULL,
  `subject_id` INT NOT NULL,
  `marks_obtained` DECIMAL(5,2) NOT NULL,
  `remarks` VARCHAR(255) NULL,
  `entered_by` INT NOT NULL,
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_sm_exam_id` FOREIGN KEY (`exam_id`)
    REFERENCES `exams` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  CONSTRAINT `fk_sm_student_id` FOREIGN KEY (`student_id`)
    REFERENCES `students` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  CONSTRAINT `fk_sm_subject_id` FOREIGN KEY (`subject_id`)
    REFERENCES `subjects` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  CONSTRAINT `fk_sm_entered_by` FOREIGN KEY (`entered_by`)
    REFERENCES `users` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  UNIQUE KEY `uk_exam_student_subject` (`exam_id`, `student_id`, `subject_id`),
  INDEX `idx_sm_exam_id` (`exam_id`),
  INDEX `idx_sm_student_id` (`student_id`),
  INDEX `idx_sm_subject_id` (`subject_id`),
  INDEX `idx_sm_exam_subject` (`exam_id`, `subject_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 15. Timetables Table (Task 10 Timetable Management Module)
CREATE TABLE IF NOT EXISTS `timetables` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `class_id` INT NOT NULL,
  `subject_id` INT NOT NULL,
  `teacher_id` INT NOT NULL,
  `day_of_week` ENUM('Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday') NOT NULL,
  `start_time` TIME NOT NULL,
  `end_time` TIME NOT NULL,
  `room` VARCHAR(50) NOT NULL,
  `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_tt_class_id` FOREIGN KEY (`class_id`)
    REFERENCES `classes` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  CONSTRAINT `fk_tt_subject_id` FOREIGN KEY (`subject_id`)
    REFERENCES `subjects` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  CONSTRAINT `fk_tt_teacher_id` FOREIGN KEY (`teacher_id`)
    REFERENCES `teachers` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  INDEX `idx_tt_class_id` (`class_id`),
  INDEX `idx_tt_teacher_id` (`teacher_id`),
  INDEX `idx_tt_subject_id` (`subject_id`),
  INDEX `idx_tt_day_of_week` (`day_of_week`),
  INDEX `idx_tt_status` (`status`),
  INDEX `idx_tt_class_day_time` (`class_id`, `day_of_week`, `start_time`, `end_time`),
  INDEX `idx_tt_teacher_day_time` (`teacher_id`, `day_of_week`, `start_time`, `end_time`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- 16. Notices Table (Task 10 Notice Board Module)
CREATE TABLE IF NOT EXISTS `notices` (
  `id` INT AUTO_INCREMENT PRIMARY KEY,
  `title` VARCHAR(200) NOT NULL,
  `content` TEXT NOT NULL,
  `category` ENUM('general', 'academic', 'examination', 'attendance', 'event') NOT NULL DEFAULT 'general',
  `priority` ENUM('normal', 'important', 'urgent') NOT NULL DEFAULT 'normal',
  `target_audience` ENUM('all', 'students', 'teachers') NOT NULL DEFAULT 'all',
  `publish_date` DATETIME NULL,
  `expiry_date` DATETIME NULL,
  `created_by` INT NOT NULL,
  `status` ENUM('draft', 'published', 'archived') NOT NULL DEFAULT 'draft',
  `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT `fk_notices_created_by` FOREIGN KEY (`created_by`)
    REFERENCES `users` (`id`)
    ON DELETE RESTRICT
    ON UPDATE CASCADE,
  INDEX `idx_notices_category` (`category`),
  INDEX `idx_notices_target_audience` (`target_audience`),
  INDEX `idx_notices_priority` (`priority`),
  INDEX `idx_notices_status` (`status`),
  INDEX `idx_notices_publish_date` (`publish_date`),
  INDEX `idx_notices_created_by` (`created_by`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;


