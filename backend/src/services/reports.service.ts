import pool from '../config/database.js';
import { RowDataPacket } from 'mysql2';
import {
  StudentStatsSummary,
  AttendanceReportSummary,
  ExamReportSummary,
  AcademicStructureSummary,
  ConsolidatedReportsSummary,
  ReportFilters,
} from '../models/report.model.js';

export class ReportsService {
  /**
   * 1. Student Statistics Report
   */
  static async getStudentStats(): Promise<StudentStatsSummary> {
    const [totalRows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN status = 'active' THEN 1 ELSE 0 END) as active,
        SUM(CASE WHEN status = 'inactive' THEN 1 ELSE 0 END) as inactive,
        SUM(CASE WHEN gender = 'male' THEN 1 ELSE 0 END) as male,
        SUM(CASE WHEN gender = 'female' THEN 1 ELSE 0 END) as female,
        SUM(CASE WHEN gender = 'other' THEN 1 ELSE 0 END) as other
       FROM students`
    );

    const row = totalRows[0];
    return {
      totalStudents: Number(row.total) || 0,
      activeStudents: Number(row.active) || 0,
      inactiveStudents: Number(row.inactive) || 0,
      genderBreakdown: {
        male: Number(row.male) || 0,
        female: Number(row.female) || 0,
        other: Number(row.other) || 0,
      },
    };
  }

  /**
   * 2. Attendance Report Summary & Subject-wise Breakdown
   */
  static async getAttendanceReport(filters: ReportFilters): Promise<AttendanceReportSummary> {
    const whereClauses: string[] = [];
    const params: any[] = [];

    if (filters.classId) {
      whereClauses.push('a.class_id = ?');
      params.push(filters.classId);
    }
    if (filters.subjectId) {
      whereClauses.push('a.subject_id = ?');
      params.push(filters.subjectId);
    }
    if (filters.startDate) {
      whereClauses.push('a.attendance_date >= ?');
      params.push(filters.startDate);
    }
    if (filters.endDate) {
      whereClauses.push('a.attendance_date <= ?');
      params.push(filters.endDate);
    }

    const whereSQL = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    // Overall Attendance
    const [overallRows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present_count,
        SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as absent_count,
        SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END) as late_count
       FROM attendance a
       ${whereSQL}`,
      params
    );

    const total = Number(overallRows[0]?.total) || 0;
    const presentCount = Number(overallRows[0]?.present_count) || 0;
    const absentCount = Number(overallRows[0]?.absent_count) || 0;
    const lateCount = Number(overallRows[0]?.late_count) || 0;

    // Standard institutional standing: (present + late) / total * 100
    const overallPercentage = total > 0 ? Number((((presentCount + lateCount) / total) * 100).toFixed(1)) : 0;

    // Subject-wise Breakdown
    const [subjectRows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        s.id as subject_id,
        s.name as subject_name,
        s.code as subject_code,
        COUNT(a.id) as total_sessions,
        SUM(CASE WHEN a.status = 'present' THEN 1 ELSE 0 END) as present_sessions,
        SUM(CASE WHEN a.status = 'absent' THEN 1 ELSE 0 END) as absent_sessions,
        SUM(CASE WHEN a.status = 'late' THEN 1 ELSE 0 END) as late_sessions
       FROM subjects s
       LEFT JOIN attendance a ON s.id = a.subject_id ${whereClauses.length > 0 ? `AND ${whereClauses.join(' AND ')}` : ''}
       WHERE s.status = 'active'
       GROUP BY s.id, s.name, s.code
       HAVING total_sessions > 0
       ORDER BY s.name ASC`,
      params
    );

    const subjectBreakdown = (subjectRows as any[]).map((sr: any) => {
      const subTotal = Number(sr.total_sessions) || 0;
      const subPresent = Number(sr.present_sessions) || 0;
      const subAbsent = Number(sr.absent_sessions) || 0;
      const subLate = Number(sr.late_sessions) || 0;
      const rate = subTotal > 0 ? Number((((subPresent + subLate) / subTotal) * 100).toFixed(1)) : 0;

      return {
        subjectId: sr.subject_id,
        subjectName: sr.subject_name,
        subjectCode: sr.subject_code,
        totalSessions: subTotal,
        presentCount: subPresent,
        absentCount: subAbsent,
        lateCount: subLate,
        attendanceRate: rate,
      };
    });

    return {
      overallPercentage,
      totalRecords: total,
      presentCount,
      absentCount,
      lateCount,
      subjectBreakdown,
    };
  }

  /**
   * 3. Examination Report
   */
  static async getExamReport(filters: ReportFilters): Promise<ExamReportSummary> {
    const whereClauses: string[] = [];
    const params: any[] = [];

    if (filters.academicYear) {
      whereClauses.push('e.academic_year = ?');
      params.push(filters.academicYear);
    }
    if (filters.classId) {
      whereClauses.push('e.class_id = ?');
      params.push(filters.classId);
    }

    const whereSQL = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    // Exam counts
    const [examCountRows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        COUNT(*) as total,
        SUM(CASE WHEN e.status = 'published' THEN 1 ELSE 0 END) as published_count,
        SUM(CASE WHEN e.status = 'completed' THEN 1 ELSE 0 END) as completed_count,
        SUM(CASE WHEN e.status = 'draft' THEN 1 ELSE 0 END) as draft_count
       FROM exams e
       ${whereSQL}`,
      params
    );

    const totalExams = Number(examCountRows[0]?.total) || 0;
    const publishedExams = Number(examCountRows[0]?.published_count) || 0;
    const completedExams = Number(examCountRows[0]?.completed_count) || 0;
    const draftExams = Number(examCountRows[0]?.draft_count) || 0;

    // Student Marks aggregates
    const [marksRows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        sm.student_id,
        sm.exam_id,
        SUM(sm.marks_obtained) as student_total,
        SUM(es.max_marks) as student_max,
        MIN(CASE WHEN sm.marks_obtained >= es.passing_marks THEN 1 ELSE 0 END) as is_all_passed
       FROM student_marks sm
       JOIN exam_subjects es ON sm.exam_id = es.exam_id AND sm.subject_id = es.subject_id
       JOIN exams e ON sm.exam_id = e.id
       ${whereSQL}
       GROUP BY sm.exam_id, sm.student_id`,
      params
    );

    let studentsPassed = 0;
    let studentsFailed = 0;
    let totalPercentageSum = 0;

    for (const r of marksRows) {
      const studentMax = Number(r.student_max) || 0;
      const studentTotal = Number(r.student_total) || 0;
      const allPassed = Number(r.is_all_passed) === 1;

      if (studentMax > 0) {
        const pct = (studentTotal / studentMax) * 100;
        totalPercentageSum += pct;
      }

      if (allPassed) {
        studentsPassed++;
      } else {
        studentsFailed++;
      }
    }

    const totalEvaluated = marksRows.length;
    const passPercentage = totalEvaluated > 0 ? Number(((studentsPassed / totalEvaluated) * 100).toFixed(1)) : 0;
    const averagePercentage = totalEvaluated > 0 ? Number((totalPercentageSum / totalEvaluated).toFixed(1)) : 0;

    return {
      totalExams,
      publishedExams,
      completedExams,
      draftExams,
      totalEvaluatedMarks: totalEvaluated,
      studentsPassed,
      studentsFailed,
      passPercentage,
      averagePercentage,
    };
  }

  /**
   * 4. Academic Structure Summary
   */
  static async getAcademicStructureSummary(): Promise<AcademicStructureSummary> {
    const [counts] = await pool.query<RowDataPacket[]>(
      `SELECT 
        (SELECT COUNT(*) FROM departments WHERE status = 'active') as departments_count,
        (SELECT COUNT(*) FROM courses WHERE status = 'active') as courses_count,
        (SELECT COUNT(*) FROM classes WHERE status = 'active') as classes_count,
        (SELECT COUNT(*) FROM subjects WHERE status = 'active') as subjects_count,
        (SELECT COUNT(*) FROM teachers WHERE status = 'active') as teachers_count`
    );

    const r = counts[0];
    return {
      departmentsCount: Number(r.departments_count) || 0,
      coursesCount: Number(r.courses_count) || 0,
      classesCount: Number(r.classes_count) || 0,
      subjectsCount: Number(r.subjects_count) || 0,
      teachersCount: Number(r.teachers_count) || 0,
    };
  }

  /**
   * 5. Consolidated Reports Summary
   */
  static async getConsolidatedSummary(filters: ReportFilters): Promise<ConsolidatedReportsSummary> {
    const [studentStats, attendanceReport, examReport, academicStructure] = await Promise.all([
      this.getStudentStats(),
      this.getAttendanceReport(filters),
      this.getExamReport(filters),
      this.getAcademicStructureSummary(),
    ]);

    return {
      studentStats,
      attendanceReport,
      examReport,
      academicStructure,
    };
  }

  /**
   * 6. Export Students CSV
   */
  static async exportStudentsCsv(): Promise<string> {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        s.student_number,
        s.full_name,
        u.email,
        s.gender,
        s.phone,
        s.date_of_birth,
        s.admission_date,
        s.status,
        c.name as class_name,
        c.division,
        co.name as course_name,
        d.name as department_name
       FROM students s
       JOIN users u ON s.user_id = u.id
       LEFT JOIN student_enrollments se ON s.id = se.student_id AND se.status = 'active'
       LEFT JOIN classes c ON se.class_id = c.id
       LEFT JOIN courses co ON c.course_id = co.id
       LEFT JOIN departments d ON co.department_id = d.id
       ORDER BY s.student_number ASC`
    );

    const headers = [
      'Student ID',
      'Full Name',
      'Email',
      'Gender',
      'Phone',
      'Date of Birth',
      'Admission Date',
      'Status',
      'Enrolled Class',
      'Division',
      'Course',
      'Department',
    ];

    const csvRows = [headers.join(',')];

    for (const r of rows) {
      const line = [
        `"${r.student_number || ''}"`,
        `"${(r.full_name || '').replace(/"/g, '""')}"`,
        `"${r.email || ''}"`,
        `"${r.gender || ''}"`,
        `"${r.phone || ''}"`,
        `"${r.date_of_birth ? new Date(r.date_of_birth).toISOString().split('T')[0] : ''}"`,
        `"${r.admission_date ? new Date(r.admission_date).toISOString().split('T')[0] : ''}"`,
        `"${r.status || ''}"`,
        `"${r.class_name || 'Not Enrolled'}"`,
        `"${r.division || '-'}"`,
        `"${(r.course_name || '-').replace(/"/g, '""')}"`,
        `"${(r.department_name || '-').replace(/"/g, '""')}"`,
      ];
      csvRows.push(line.join(','));
    }

    return csvRows.join('\n');
  }

  /**
   * 7. Export Attendance CSV
   */
  static async exportAttendanceCsv(filters: ReportFilters): Promise<string> {
    const whereClauses: string[] = [];
    const params: any[] = [];

    if (filters.classId) {
      whereClauses.push('a.class_id = ?');
      params.push(filters.classId);
    }
    if (filters.subjectId) {
      whereClauses.push('a.subject_id = ?');
      params.push(filters.subjectId);
    }
    if (filters.startDate) {
      whereClauses.push('a.attendance_date >= ?');
      params.push(filters.startDate);
    }
    if (filters.endDate) {
      whereClauses.push('a.attendance_date <= ?');
      params.push(filters.endDate);
    }

    const whereSQL = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        a.attendance_date,
        s.student_number,
        s.full_name as student_name,
        c.name as class_name,
        sub.name as subject_name,
        sub.code as subject_code,
        a.status,
        a.remarks,
        u.username as marked_by_name
       FROM attendance a
       JOIN students s ON a.student_id = s.id
       JOIN classes c ON a.class_id = c.id
       JOIN subjects sub ON a.subject_id = sub.id
       JOIN users u ON a.marked_by = u.id
       ${whereSQL}
       ORDER BY a.attendance_date DESC, s.student_number ASC`,
      params
    );

    const headers = [
      'Date',
      'Student ID',
      'Student Name',
      'Class',
      'Subject Code',
      'Subject Name',
      'Status',
      'Remarks',
      'Marked By',
    ];

    const csvRows = [headers.join(',')];

    for (const r of rows) {
      const line = [
        `"${r.attendance_date ? new Date(r.attendance_date).toISOString().split('T')[0] : ''}"`,
        `"${r.student_number || ''}"`,
        `"${(r.student_name || '').replace(/"/g, '""')}"`,
        `"${r.class_name || ''}"`,
        `"${r.subject_code || ''}"`,
        `"${(r.subject_name || '').replace(/"/g, '""')}"`,
        `"${(r.status || '').toUpperCase()}"`,
        `"${(r.remarks || '').replace(/"/g, '""')}"`,
        `"${r.marked_by_name || ''}"`,
      ];
      csvRows.push(line.join(','));
    }

    return csvRows.join('\n');
  }

  /**
   * 8. Export Examination Results CSV
   */
  static async exportExamResultsCsv(filters: ReportFilters): Promise<string> {
    const whereClauses: string[] = [];
    const params: any[] = [];

    if (filters.academicYear) {
      whereClauses.push('e.academic_year = ?');
      params.push(filters.academicYear);
    }
    if (filters.classId) {
      whereClauses.push('e.class_id = ?');
      params.push(filters.classId);
    }

    const whereSQL = whereClauses.length > 0 ? `WHERE ${whereClauses.join(' AND ')}` : '';

    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT 
        e.name as exam_name,
        e.academic_year,
        c.name as class_name,
        s.student_number,
        s.full_name as student_name,
        sub.name as subject_name,
        sub.code as subject_code,
        sm.marks_obtained,
        es.max_marks,
        es.passing_marks,
        CASE WHEN sm.marks_obtained >= es.passing_marks THEN 'PASS' ELSE 'FAIL' END as subject_status,
        sm.remarks
       FROM student_marks sm
       JOIN exams e ON sm.exam_id = e.id
       JOIN classes c ON e.class_id = c.id
       JOIN students s ON sm.student_id = s.id
       JOIN subjects sub ON sm.subject_id = sub.id
       JOIN exam_subjects es ON sm.exam_id = es.exam_id AND sm.subject_id = es.subject_id
       ${whereSQL}
       ORDER BY e.name ASC, s.student_number ASC, sub.name ASC`,
      params
    );

    const headers = [
      'Examination',
      'Academic Year',
      'Class',
      'Student ID',
      'Student Name',
      'Subject Code',
      'Subject Name',
      'Marks Obtained',
      'Max Marks',
      'Passing Marks',
      'Result',
      'Remarks',
    ];

    const csvRows = [headers.join(',')];

    for (const r of rows) {
      const line = [
        `"${(r.exam_name || '').replace(/"/g, '""')}"`,
        `"${r.academic_year || ''}"`,
        `"${r.class_name || ''}"`,
        `"${r.student_number || ''}"`,
        `"${(r.student_name || '').replace(/"/g, '""')}"`,
        `"${r.subject_code || ''}"`,
        `"${(r.subject_name || '').replace(/"/g, '""')}"`,
        `"${r.marks_obtained}"`,
        `"${r.max_marks}"`,
        `"${r.passing_marks}"`,
        `"${r.subject_status}"`,
        `"${(r.remarks || '').replace(/"/g, '""')}"`,
      ];
      csvRows.push(line.join(','));
    }

    return csvRows.join('\n');
  }
}
