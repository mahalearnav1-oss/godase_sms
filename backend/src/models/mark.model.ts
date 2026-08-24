import { RowDataPacket } from 'mysql2';

export interface StudentMark {
  id: number;
  exam_id: number;
  student_id: number;
  subject_id: number;
  marks_obtained: number;
  remarks: string | null;
  entered_by: number;
  created_at: Date;
  updated_at: Date;
  student_name?: string;
  student_number?: string;
  subject_name?: string;
  subject_code?: string;
  exam_name?: string;
  max_marks?: number;
  passing_marks?: number;
  grade?: string;
  status?: 'PASS' | 'FAIL';
  entered_by_name?: string;
}

export interface StudentMarkRow extends RowDataPacket {
  id: number;
  exam_id: number;
  student_id: number;
  subject_id: number;
  marks_obtained: string | number;
  remarks: string | null;
  entered_by: number;
  created_at: Date;
  updated_at: Date;
  student_name?: string;
  student_number?: string;
  subject_name?: string;
  subject_code?: string;
  exam_name?: string;
  max_marks?: string | number;
  passing_marks?: string | number;
  entered_by_name?: string;
}

export interface CreateMarkInput {
  examId: number;
  studentId: number;
  subjectId: number;
  marksObtained: number;
  remarks?: string;
}

export interface BulkMarkRecordInput {
  studentId: number;
  marksObtained: number;
  remarks?: string;
}

export interface BulkMarkInput {
  examId: number;
  subjectId: number;
  records: BulkMarkRecordInput[];
}

export interface UpdateMarkInput {
  marksObtained: number;
  remarks?: string;
}

export interface MarkFilters {
  page?: number;
  limit?: number;
  examId?: number;
  studentId?: number;
  classId?: number;
  subjectId?: number;
}
