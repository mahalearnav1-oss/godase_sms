import { AcademicStatus } from './department.model.js';

export type SubjectType = 'theory' | 'practical' | 'elective';

export interface Subject {
  id: number;
  name: string;
  code: string;
  credits: number;
  subject_type: SubjectType;
  status: AcademicStatus;
  created_at: Date;
  updated_at: Date;
}

export interface CreateSubjectDTO {
  name: string;
  code: string;
  credits: number;
  subject_type: SubjectType;
  status?: AcademicStatus;
}

export interface UpdateSubjectDTO {
  name?: string;
  code?: string;
  credits?: number;
  subject_type?: SubjectType;
  status?: AcademicStatus;
}

export interface SubjectQueryOptions {
  page?: number;
  limit?: number;
  search?: string;
  subject_type?: SubjectType;
  status?: AcademicStatus;
  sortBy?: 'id' | 'name' | 'code' | 'credits' | 'subject_type' | 'status' | 'created_at';
  sortOrder?: 'ASC' | 'DESC';
}

export interface PaginatedSubjectsResult {
  subjects: Subject[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
