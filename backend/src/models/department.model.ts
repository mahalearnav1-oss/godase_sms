export type AcademicStatus = 'active' | 'inactive';

export interface Department {
  id: number;
  name: string;
  code: string;
  description: string | null;
  status: AcademicStatus;
  created_at: Date;
  updated_at: Date;
}

export interface CreateDepartmentDTO {
  name: string;
  code: string;
  description?: string;
  status?: AcademicStatus;
}

export interface UpdateDepartmentDTO {
  name?: string;
  code?: string;
  description?: string;
  status?: AcademicStatus;
}

export interface DepartmentQueryOptions {
  page?: number;
  limit?: number;
  search?: string;
  status?: AcademicStatus;
  sortBy?: 'id' | 'name' | 'code' | 'status' | 'created_at';
  sortOrder?: 'ASC' | 'DESC';
}

export interface PaginatedDepartmentsResult {
  departments: Department[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
