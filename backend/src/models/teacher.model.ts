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
  created_at: Date;
  updated_at: Date;
}

export interface TeacherWithUser extends Teacher {
  email: string;
  username: string;
  user_is_active: boolean;
}

export interface CreateTeacherDTO {
  email: string;
  password: string;
  employee_number: string;
  full_name: string;
  date_of_birth: string;
  gender: TeacherGender;
  qualification: string;
  specialization?: string;
  phone: string;
  address?: string;
  joining_date: string;
  status?: TeacherStatus;
}

export interface UpdateTeacherDTO {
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

export interface TeacherQueryOptions {
  page?: number;
  limit?: number;
  search?: string;
  status?: TeacherStatus;
  sortBy?: 'id' | 'employee_number' | 'full_name' | 'joining_date' | 'qualification' | 'status' | 'created_at';
  sortOrder?: 'ASC' | 'DESC';
}

export interface PaginatedTeachersResult {
  teachers: TeacherWithUser[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
