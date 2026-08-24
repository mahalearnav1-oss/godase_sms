export type EnrollmentStatus = 'active' | 'completed' | 'cancelled';

export interface StudentEnrollmentEntity {
  id: number;
  student_id: number;
  class_id: number;
  academic_year: string;
  enrollment_date: Date | string;
  status: EnrollmentStatus;
  created_at: Date;
  updated_at: Date;
}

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

export interface EnrollmentWithDetails {
  id: number;
  student: EnrollmentStudentSummary;
  class: EnrollmentClassSummary;
  course: EnrollmentCourseSummary;
  department: EnrollmentDepartmentSummary;
  academicYear: string;
  enrollmentDate: string;
  status: EnrollmentStatus;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateEnrollmentDTO {
  studentId?: number;
  student_id?: number;
  classId?: number;
  class_id?: number;
  academicYear?: string;
  academic_year?: string;
  enrollmentDate?: string;
  enrollment_date?: string;
  status?: EnrollmentStatus;
}

export interface TransferEnrollmentDTO {
  classId?: number;
  class_id?: number;
  academicYear?: string;
  academic_year?: string;
  enrollmentDate?: string;
  enrollment_date?: string;
}

export interface EnrollmentQueryOptions {
  page?: number;
  limit?: number;
  search?: string;
  academicYear?: string;
  academic_year?: string;
  classId?: number;
  class_id?: number;
  courseId?: number;
  course_id?: number;
  status?: EnrollmentStatus;
  sortBy?: 'id' | 'enrollment_date' | 'academic_year' | 'status' | 'created_at';
  sortOrder?: 'ASC' | 'DESC';
}

export interface PaginatedEnrollmentsResult {
  enrollments: EnrollmentWithDetails[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
