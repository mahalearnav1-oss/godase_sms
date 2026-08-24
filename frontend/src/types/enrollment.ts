export type EnrollmentStatus = 'active' | 'completed' | 'cancelled';

export interface EnrollmentStudentSummary {
  id: number;
  studentNumber: string;
  fullName: string;
  email: string;
}

export interface EnrollmentClassSummary {
  id: number;
  name: string;
  division: string;
  semester: number;
}

export interface EnrollmentCourseSummary {
  id: number;
  name: string;
  code: string;
}

export interface EnrollmentDepartmentSummary {
  id: number;
  name: string;
  code: string;
}

export interface Enrollment {
  id: number;
  student: EnrollmentStudentSummary;
  class: EnrollmentClassSummary;
  course: EnrollmentCourseSummary;
  department: EnrollmentDepartmentSummary;
  academicYear: string;
  enrollmentDate: string;
  status: EnrollmentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface CreateEnrollmentInput {
  studentId: number;
  classId: number;
  academicYear: string;
  enrollmentDate: string;
  status?: EnrollmentStatus;
}

export interface TransferEnrollmentInput {
  classId: number;
  academicYear?: string;
  enrollmentDate?: string;
}

export interface PaginatedEnrollments {
  enrollments: Enrollment[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
