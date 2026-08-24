export type AttendanceStatus = 'present' | 'absent' | 'late';

export interface AttendanceEntity {
  id: number;
  student_id: number;
  class_id: number;
  subject_id: number;
  attendance_date: string;
  status: AttendanceStatus;
  remarks: string | null;
  marked_by: number;
  created_at: Date;
  updated_at: Date;
}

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

export interface AttendanceWithDetails {
  id: number;
  student: AttendanceStudentSummary;
  class: AttendanceClassSummary;
  course: AttendanceCourseSummary;
  subject: AttendanceSubjectSummary;
  attendanceDate: string;
  status: AttendanceStatus;
  remarks: string | null;
  markedBy: AttendanceMarkedBySummary;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateAttendanceDTO {
  studentId: number;
  classId: number;
  subjectId: number;
  attendanceDate: string;
  status: AttendanceStatus;
  remarks?: string;
}

export interface BulkAttendanceRecord {
  studentId: number;
  status: AttendanceStatus;
  remarks?: string;
}

export interface BulkAttendanceDTO {
  classId: number;
  subjectId: number;
  attendanceDate: string;
  records: BulkAttendanceRecord[];
}

export interface UpdateAttendanceDTO {
  status?: AttendanceStatus;
  remarks?: string | null;
}

export interface AttendanceQueryOptions {
  page?: number;
  limit?: number;
  studentId?: number;
  classId?: number;
  subjectId?: number;
  date?: string;
  startDate?: string;
  endDate?: string;
  status?: AttendanceStatus;
  sortBy?: 'id' | 'attendance_date' | 'status' | 'created_at';
  sortOrder?: 'ASC' | 'DESC';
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

export interface AttendanceSummaryResult {
  total: number;
  present: number;
  absent: number;
  late: number;
  percentage: number;
  subjectBreakdown?: SubjectAttendanceSummary[];
}

export interface PaginatedAttendanceResult {
  attendance: AttendanceWithDetails[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
