import { RowDataPacket } from 'mysql2';

export type ExamType = 'unit_test' | 'midterm' | 'final' | 'practical' | 'internal';
export type ExamStatus = 'draft' | 'published' | 'completed';

export interface ExamClassSummary {
  id: number;
  name: string;
  division: string;
  semester: number;
  courseName?: string;
  courseCode?: string;
  departmentName?: string;
}

export interface Exam {
  id: number;
  name: string;
  academic_year: string;
  class_id: number;
  class?: ExamClassSummary;
  exam_type: ExamType;
  start_date: string;
  end_date: string;
  status: ExamStatus;
  subjects_count?: number;
  created_at: Date;
  updated_at: Date;
}

export interface ExamSubject {
  id: number;
  exam_id: number;
  subject_id: number;
  subject_name: string;
  subject_code: string;
  credits: number;
  max_marks: number;
  passing_marks: number;
  created_at: Date;
  updated_at: Date;
}

export interface ExamRow extends RowDataPacket {
  id: number;
  name: string;
  academic_year: string;
  class_id: number;
  exam_type: ExamType;
  start_date: string;
  end_date: string;
  status: ExamStatus;
  created_at: Date;
  updated_at: Date;
  class_name?: string;
  division?: string;
  semester?: number;
  course_name?: string;
  course_code?: string;
  department_name?: string;
  subjects_count?: number;
}

export interface ExamSubjectRow extends RowDataPacket {
  id: number;
  exam_id: number;
  subject_id: number;
  max_marks: string | number;
  passing_marks: string | number;
  created_at: Date;
  updated_at: Date;
  subject_name?: string;
  subject_code?: string;
  credits?: number;
}

export interface CreateExamInput {
  name: string;
  academicYear: string;
  classId: number;
  examType: ExamType;
  startDate: string;
  endDate: string;
}

export interface UpdateExamInput {
  name?: string;
  academicYear?: string;
  examType?: ExamType;
  startDate?: string;
  endDate?: string;
}

export interface UpdateExamStatusInput {
  status: ExamStatus;
}

export interface AddExamSubjectInput {
  subjectId: number;
  maxMarks?: number;
  passingMarks?: number;
}

export interface UpdateExamSubjectInput {
  maxMarks: number;
  passingMarks: number;
}

export interface ExamFilters {
  page?: number;
  limit?: number;
  classId?: number;
  academicYear?: string;
  examType?: ExamType;
  status?: ExamStatus;
  search?: string;
}

export interface PaginatedExams {
  exams: Exam[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
