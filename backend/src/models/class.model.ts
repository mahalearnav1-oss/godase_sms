import { AcademicStatus } from './department.model.js';

export interface ClassEntity {
  id: number;
  course_id: number;
  name: string;
  academic_year: string;
  semester: number;
  division: string;
  status: AcademicStatus;
  created_at: Date;
  updated_at: Date;
}

export interface ClassWithCourse extends ClassEntity {
  course_name: string;
  course_code: string;
  department_id: number;
  department_name: string;
}

export interface CreateClassDTO {
  course_id: number;
  name: string;
  academic_year: string;
  semester: number;
  division: string;
  status?: AcademicStatus;
}

export interface UpdateClassDTO {
  course_id?: number;
  name?: string;
  academic_year?: string;
  semester?: number;
  division?: string;
  status?: AcademicStatus;
}

export interface ClassQueryOptions {
  page?: number;
  limit?: number;
  search?: string;
  course_id?: number;
  academic_year?: string;
  semester?: number;
  status?: AcademicStatus;
  sortBy?: 'id' | 'name' | 'academic_year' | 'semester' | 'division' | 'status' | 'created_at';
  sortOrder?: 'ASC' | 'DESC';
}

export interface PaginatedClassesResult {
  classes: ClassWithCourse[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
