export interface StudentStatsSummary {
  totalStudents: number;
  activeStudents: number;
  inactiveStudents: number;
  genderBreakdown: {
    male: number;
    female: number;
    other: number;
  };
}

export interface AttendanceSubjectReportItem {
  subjectId: number;
  subjectName: string;
  subjectCode: string;
  totalSessions: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  attendanceRate: number;
}

export interface AttendanceReportSummary {
  overallPercentage: number;
  totalRecords: number;
  presentCount: number;
  absentCount: number;
  lateCount: number;
  subjectBreakdown: AttendanceSubjectReportItem[];
}

export interface ExamReportSummary {
  totalExams: number;
  publishedExams: number;
  completedExams: number;
  draftExams: number;
  totalEvaluatedMarks: number;
  studentsPassed: number;
  studentsFailed: number;
  passPercentage: number;
  averagePercentage: number;
}

export interface AcademicStructureSummary {
  departmentsCount: number;
  coursesCount: number;
  classesCount: number;
  subjectsCount: number;
  teachersCount: number;
}

export interface ConsolidatedReportsSummary {
  studentStats: StudentStatsSummary;
  attendanceReport: AttendanceReportSummary;
  examReport: ExamReportSummary;
  academicStructure: AcademicStructureSummary;
}

export interface ReportFilters {
  academicYear?: string;
  classId?: number;
  courseId?: number;
  subjectId?: number;
  startDate?: string;
  endDate?: string;
}
