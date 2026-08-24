export type TeacherGender = 'male' | 'female' | 'other';
export type TeacherStatus = 'active' | 'inactive';

export interface Teacher {
  id: number;
  user_id: number;
  employee_number: string;
  full_name: string;
  date_of_birth: string;
  gender: TeacherGender;
  phone: string;
  address: string | null;
  joining_date: string;
  qualification: string;
  specialization: string | null;
  status: TeacherStatus;
  created_at: string;
  updated_at: string;
  email: string;
  username: string;
  user_is_active: boolean;
}

export interface TeacherFilters {
  page?: number;
  limit?: number;
  search?: string;
  status?: TeacherStatus;
  sortBy?: string;
  sortOrder?: 'ASC' | 'DESC';
}

export interface PaginatedTeachers {
  teachers: Teacher[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface CreateTeacherInput {
  employee_number: string;
  full_name: string;
  email: string;
  password?: string;
  date_of_birth: string;
  gender: TeacherGender;
  qualification: string;
  specialization?: string;
  phone: string;
  address?: string;
  joining_date: string;
  status?: TeacherStatus;
}

export interface UpdateTeacherInput {
  employee_number?: string;
  full_name?: string;
  date_of_birth?: string;
  gender?: TeacherGender;
  qualification?: string;
  specialization?: string;
  phone?: string;
  address?: string;
  joining_date?: string;
  status?: TeacherStatus;
}
