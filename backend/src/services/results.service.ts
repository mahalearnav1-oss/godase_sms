import { RowDataPacket } from 'mysql2';
import { pool } from '../config/database.js';
import {
  StudentExamResult,
  SubjectResult,
  ResultSummaryMetrics,
} from '../models/result.model.js';
import {
  calculateGrade,
  calculatePercentage,
  determineSubjectStatus,
  determineOverallStatus,
} from '../utils/grading.js';

export class ResultsService {
  /**
   * Helper: Get Student profile ID from User ID
   */
  private static async getStudentIdByUserId(userId: number): Promise<number | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM students WHERE user_id = ? AND status = "active" LIMIT 1',
      [userId]
    );
    return rows.length > 0 ? rows[0].id : null;
  }

  /**
   * Helper: Get Teacher profile ID from User ID
   */
  private static async getTeacherIdByUserId(userId: number): Promise<number | null> {
    const [rows] = await pool.query<RowDataPacket[]>(
      'SELECT id FROM teachers WHERE user_id = ? AND status = "active" LIMIT 1',
      [userId]
    );
    return rows.length > 0 ? rows[0].id : null;
  }

  /**
   * Get Student Results for exams
   */
  static async getStudentResults(
    studentId: number,
    examId?: number,
    userRole: string = 'admin',
    userId?: number
  ): Promise<StudentExamResult[]> {
    // 1. Verify student exists
    const [studentRows] = await pool.query<RowDataPacket[]>(
      'SELECT id, student_number, full_name, user_id FROM students WHERE id = ? LIMIT 1',
      [studentId]
    );

    if (studentRows.length === 0) {
      const error: any = new Error('Student not found');
      error.statusCode = 404;
      throw error;
    }
    const student = studentRows[0];

    // RBAC: Student can ONLY view their own results
    if (userRole === 'student') {
      if (student.user_id !== userId) {
        const error: any = new Error('Access denied: You can only view your own results');
        error.statusCode = 403;
        throw error;
      }
    }

    // 2. Fetch Exams for student's classes
    const examConditions: string[] = [];
    const examParams: any[] = [];

    // Find all classes the student is or was enrolled in
    examConditions.push(`
      e.class_id IN (
        SELECT class_id FROM student_enrollments WHERE student_id = ?
      )
    `);
    examParams.push(studentId);

    // If student role, ONLY show published or completed exams
    if (userRole === 'student') {
      examConditions.push('e.status IN ("published", "completed")');
    }

    if (examId) {
      examConditions.push('e.id = ?');
      examParams.push(examId);
    }

    const examSql = `
      SELECT 
        e.id,
        e.name,
        e.academic_year,
        e.exam_type,
        e.status,
        e.class_id,
        c.name as class_name,
        c.division,
        c.semester
      FROM exams e
      INNER JOIN classes c ON c.id = e.class_id
      WHERE ${examConditions.join(' AND ')}
      ORDER BY e.start_date DESC, e.id DESC
    `;

    const [exams] = await pool.query<RowDataPacket[]>(examSql, examParams);

    const results: StudentExamResult[] = [];

    for (const exam of exams) {
      // Fetch exam subjects and joined student marks
      const marksSql = `
        SELECT 
          es.subject_id,
          s.name as subject_name,
          s.code as subject_code,
          es.max_marks,
          es.passing_marks,
          sm.marks_obtained,
          sm.remarks
        FROM exam_subjects es
        INNER JOIN subjects s ON s.id = es.subject_id
        LEFT JOIN student_marks sm ON sm.exam_id = es.exam_id 
          AND sm.subject_id = es.subject_id 
          AND sm.student_id = ?
        WHERE es.exam_id = ?
        ORDER BY s.code ASC, s.name ASC
      `;

      const [subjectRows] = await pool.query<RowDataPacket[]>(marksSql, [studentId, exam.id]);

      let totalMarksObtained = 0;
      let totalMaxMarks = 0;
      let passedCount = 0;
      let failedCount = 0;
      const subjectStatuses: ('PASS' | 'FAIL')[] = [];

      const subjects: SubjectResult[] = subjectRows.map((r) => {
        const marksObtained = r.marks_obtained !== null ? Number(r.marks_obtained) : 0;
        const maxMarks = Number(r.max_marks || 100);
        const passingMarks = Number(r.passing_marks || 40);
        const pct = calculatePercentage(marksObtained, maxMarks);
        const subStatus = determineSubjectStatus(marksObtained, passingMarks);

        totalMarksObtained += marksObtained;
        totalMaxMarks += maxMarks;
        if (subStatus === 'PASS') {
          passedCount++;
        } else {
          failedCount++;
        }
        subjectStatuses.push(subStatus);

        return {
          subjectId: r.subject_id,
          subject: r.subject_name,
          subjectCode: r.subject_code,
          marks: marksObtained,
          maxMarks,
          passingMarks,
          percentage: pct,
          grade: calculateGrade(pct),
          status: subStatus,
          remarks: r.remarks,
        };
      });

      const overallPercentage = calculatePercentage(totalMarksObtained, totalMaxMarks);
      const overallStatus = determineOverallStatus(subjectStatuses);
      const overallGrade = calculateGrade(overallPercentage);

      results.push({
        student: {
          id: student.id,
          studentNumber: student.student_number,
          fullName: student.full_name,
        },
        exam: {
          id: exam.id,
          name: exam.name,
          academicYear: exam.academic_year,
          examType: exam.exam_type,
          status: exam.status,
          class: {
            id: exam.class_id,
            name: exam.class_name,
            division: exam.division,
            semester: exam.semester,
          },
        },
        subjects,
        summary: {
          totalMarks: totalMarksObtained,
          maxMarks: totalMaxMarks,
          percentage: overallPercentage,
          grade: overallGrade,
          status: overallStatus,
          totalSubjects: subjects.length,
          passedSubjects: passedCount,
          failedSubjects: failedCount,
        },
      });
    }

    return results;
  }

  /**
   * Aggregate Result Summary Metrics
   */
  static async getResultSummary(
    params: { examId?: number; classId?: number; studentId?: number } = {},
    userRole: string = 'admin',
    userId?: number
  ): Promise<ResultSummaryMetrics> {
    const conditions: string[] = [];
    const queryParams: any[] = [];

    if (userRole === 'student') {
      const studentId = await this.getStudentIdByUserId(userId!);
      if (!studentId) {
        return {
          totalStudents: 0,
          passed: 0,
          failed: 0,
          averagePercentage: 0,
          highestPercentage: 0,
          lowestPercentage: 0,
        };
      }
      conditions.push('s.id = ?');
      queryParams.push(studentId);
      conditions.push('e.status IN ("published", "completed")');
    } else if (userRole === 'teacher') {
      const teacherId = await this.getTeacherIdByUserId(userId!);
      if (teacherId) {
        conditions.push(
          `e.class_id IN (
            SELECT DISTINCT class_id FROM teacher_subjects WHERE teacher_id = ?
          )`
        );
        queryParams.push(teacherId);
      }
    }

    if (params.examId) {
      conditions.push('e.id = ?');
      queryParams.push(params.examId);
    }

    if (params.classId) {
      conditions.push('e.class_id = ?');
      queryParams.push(params.classId);
    }

    if (params.studentId) {
      conditions.push('s.id = ?');
      queryParams.push(params.studentId);
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    // Query all students with marks in the filtered exams
    const sql = `
      SELECT 
        sm.student_id,
        sm.exam_id,
        SUM(sm.marks_obtained) as total_obtained,
        SUM(es.max_marks) as total_max,
        MIN(CASE WHEN sm.marks_obtained >= es.passing_marks THEN 1 ELSE 0 END) as all_passed
      FROM student_marks sm
      INNER JOIN exam_subjects es ON es.exam_id = sm.exam_id AND es.subject_id = sm.subject_id
      INNER JOIN exams e ON e.id = sm.exam_id
      INNER JOIN students s ON s.id = sm.student_id
      ${whereClause}
      GROUP BY sm.student_id, sm.exam_id
    `;

    const [rows] = await pool.query<RowDataPacket[]>(sql, queryParams);

    if (rows.length === 0) {
      return {
        totalStudents: 0,
        passed: 0,
        failed: 0,
        averagePercentage: 0,
        highestPercentage: 0,
        lowestPercentage: 0,
      };
    }

    let totalPercentage = 0;
    let passed = 0;
    let failed = 0;
    let highest = 0;
    let lowest = 100;

    for (const r of rows) {
      const obtained = Number(r.total_obtained || 0);
      const max = Number(r.total_max || 100);
      const pct = calculatePercentage(obtained, max);

      totalPercentage += pct;
      if (pct > highest) highest = pct;
      if (pct < lowest) lowest = pct;

      if (Number(r.all_passed) === 1) {
        passed++;
      } else {
        failed++;
      }
    }

    const avg = Number((totalPercentage / rows.length).toFixed(2));

    return {
      totalStudents: rows.length,
      passed,
      failed,
      averagePercentage: avg,
      highestPercentage: highest,
      lowestPercentage: lowest === 100 && rows.length === 0 ? 0 : lowest,
    };
  }
}

export default ResultsService;
