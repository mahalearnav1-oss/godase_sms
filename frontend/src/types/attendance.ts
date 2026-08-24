export type AttendanceStatus = 'present' | 'absent' | 'late';

export interface AttendanceStudentSummary {
  id: number;
  studentNumber: string;
  fullName: string;
}

export interface AttendanceClassSummary {
  id: number;
  name: string;
  division: string;
  semester?: number;
}

export interface AttendanceCourseSummary {
  id: number;
  name: string;
  code: string;
}

export interface AttendanceSubjectSummary {
  id: number;
  name: string;
  code: string;
}

export interface AttendanceMarkedBySummary {
  id: number;
  name: string;
  role?: string;
}

export interface Attendance {
  id: number;
  student: AttendanceStudentSummary;
  class: AttendanceClassSummary;
  course: AttendanceCourseSummary;
  subject: AttendanceSubjectSummary;
  attendanceDate: string;
  status: AttendanceStatus;
  remarks: string | null;
  markedBy: AttendanceMarkedBySummary;
  createdAt: string;
  updatedAt: string;
}

export interface CreateAttendanceInput {
  studentId: number;
  classId: number;
  subjectId: number;
  attendanceDate: string;
  status: AttendanceStatus;
  remarks?: string;
}

export interface BulkAttendanceRecordInput {
  studentId: number;
  status: AttendanceStatus;
  remarks?: string;
}

export interface BulkAttendanceInput {
  classId: number;
  subjectId: number;
  attendanceDate: string;
  records: BulkAttendanceRecordInput[];
}

export interface UpdateAttendanceInput {
  status?: AttendanceStatus;
  remarks?: string;
}

export interface AttendanceFilters {
  page?: number;
  limit?: number;
  studentId?: number;
  classId?: number;
  subjectId?: number;
  date?: string;
  startDate?: string;
  endDate?: string;
  status?: AttendanceStatus | '';
}

export interface SubjectAttendanceSummary {
  subjectId: number;
  subjectName: string;
  subjectCode: string;
  total: number;
  present: number;
  absent: number;
  late: number;
  percentage: number;
}

export interface AttendanceSummary {
  total: number;
  present: number;
  absent: number;
  late: number;
  percentage: number;
  subjectBreakdown?: SubjectAttendanceSummary[];
}

export interface PaginatedAttendance {
  attendance: Attendance[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
