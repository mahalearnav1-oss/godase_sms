import { Enrollment } from './enrollment';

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
  created_at: string;
  updated_at: string;
  email: string;
  username: string;
  user_is_active: boolean;
  active_class_name?: string | null;
  active_course_name?: string | null;
  active_enrollment?: Enrollment | null;
  enrollment_history?: Enrollment[];
}

export interface StudentFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: StudentStatus;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface PaginatedStudents {
  students: Student[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CreateStudentInput {
  student_number: string;
  full_name: string;
  email: string;
  password?: string;
  date_of_birth: string;
  gender: StudentGender;
  phone: string;
  address?: string;
  admission_date: string;
  status?: StudentStatus;
}

export interface UpdateStudentInput {
  student_number?: string;
  full_name?: string;
  date_of_birth?: string;
  gender?: StudentGender;
  phone?: string;
  address?: string;
  admission_date?: string;
  status?: StudentStatus;
}
