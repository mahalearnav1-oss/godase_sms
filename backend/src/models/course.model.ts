import { AcademicStatus } from './department.model.js';

export interface Course {
  id: number;
  department_id: number;
  name: string;
  code: string;
  duration_years: number;
  description: string | null;
  status: AcademicStatus;
  created_at: Date;
  updated_at: Date;
}

export interface CourseWithDepartment extends Course {
  department_name: string;
  department_code: string;
}

export interface CreateCourseDTO {
  department_id: number;
  name: string;
  code: string;
  duration_years: number;
  description?: string;
  status?: AcademicStatus;
}

export interface UpdateCourseDTO {
  department_id?: number;
  name?: string;
  code?: string;
  duration_years?: number;
  description?: string;
  status?: AcademicStatus;
}

export interface CourseQueryOptions {
  page?: number;
  limit?: number;
  search?: string;
  department_id?: number;
  status?: AcademicStatus;
  sortBy?: 'id' | 'name' | 'code' | 'duration_years' | 'status' | 'created_at';
  sortOrder?: 'ASC' | 'DESC';
}

export interface PaginatedCoursesResult {
  courses: CourseWithDepartment[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
