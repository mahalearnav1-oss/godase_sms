import { EnrollmentWithDetails } from './enrollment.model.js';

export type StudentGender = 'male' | 'female' | 'other';
export type StudentStatus = 'active' | 'inactive';

export interface Student {
  id: number;
  user_id: number;
  student_number: string;
  full_name: string;
  date_of_birth: string;
  gender: StudentGender;
  phone: string;
  address: string | null;
  admission_date: string;
  status: StudentStatus;
  created_at: Date;
  updated_at: Date;
}

export interface StudentWithUser extends Student {
  email: string;
  username: string;
  user_is_active: boolean;
  active_class_name?: string | null;
  active_course_name?: string | null;
  active_enrollment?: EnrollmentWithDetails | null;
  enrollment_history?: EnrollmentWithDetails[];
}

export interface CreateStudentDTO {
  email: string;
  password: string;
  student_number: string;
  full_name: string;
  date_of_birth: string;
  gender: StudentGender;
  phone: string;
  address?: string;
  admission_date: string;
  status?: StudentStatus;
}

export interface UpdateStudentDTO {
  student_number?: string;
  full_name?: string;
  date_of_birth?: string;
  gender?: StudentGender;
  phone?: string;
  address?: string;
  admission_date?: string;
  status?: StudentStatus;
}

export interface StudentQueryOptions {
  page?: number;
  limit?: number;
  search?: string;
  status?: StudentStatus;
  sortBy?: 'id' | 'student_number' | 'full_name' | 'admission_date' | 'status' | 'created_at';
  sortOrder?: 'ASC' | 'DESC';
}

export interface PaginatedStudentsResult {
  students: StudentWithUser[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
