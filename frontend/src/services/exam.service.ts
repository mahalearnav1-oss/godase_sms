import apiClient from './api';
import { ApiResponse } from '../types/api';
import {
  Exam,
  ExamSubject,
  CreateExamInput,
  UpdateExamInput,
  UpdateExamStatusInput,
  AddExamSubjectInput,
  UpdateExamSubjectInput,
  ExamFilters,
  PaginatedExams,
} from '../types/exam';

export const examService = {
  getExams: async (params: ExamFilters = {}): Promise<PaginatedExams> => {
    const q = new URLSearchParams();
    if (params.page) q.append('page', params.page.toString());
    if (params.limit) q.append('limit', params.limit.toString());
    if (params.classId) q.append('classId', params.classId.toString());
    if (params.academicYear) q.append('academicYear', params.academicYear);
    if (params.examType) q.append('examType', params.examType);
    if (params.status) q.append('status', params.status);
    if (params.search) q.append('search', params.search);

    const res = await apiClient.get<ApiResponse<PaginatedExams>>(`/exams?${q.toString()}`);
    if (!res.data.data) throw new Error(res.data.message || 'Failed to fetch exams');
    return res.data.data;
  },

  getExamById: async (id: number): Promise<Exam> => {
    const res = await apiClient.get<ApiResponse<{ exam: Exam }>>(`/exams/${id}`);
    if (!res.data.data?.exam) throw new Error('Exam not found');
    return res.data.data.exam;
  },

  createExam: async (input: CreateExamInput): Promise<Exam> => {
    const res = await apiClient.post<ApiResponse<{ exam: Exam }>>('/exams', input);
    if (!res.data.data?.exam) throw new Error(res.data.message || 'Failed to create exam');
    return res.data.data.exam;
  },

  updateExam: async (id: number, input: UpdateExamInput): Promise<Exam> => {
    const res = await apiClient.put<ApiResponse<{ exam: Exam }>>(`/exams/${id}`, input);
    if (!res.data.data?.exam) throw new Error(res.data.message || 'Failed to update exam');
    return res.data.data.exam;
  },

  updateExamStatus: async (id: number, input: UpdateExamStatusInput): Promise<Exam> => {
    const res = await apiClient.patch<ApiResponse<{ exam: Exam }>>(`/exams/${id}/status`, input);
    if (!res.data.data?.exam) throw new Error(res.data.message || 'Failed to update exam status');
    return res.data.data.exam;
  },

  getExamSubjects: async (examId: number): Promise<ExamSubject[]> => {
    const res = await apiClient.get<ApiResponse<{ subjects: ExamSubject[] }>>(`/exams/${examId}/subjects`);
    if (!res.data.data?.subjects) throw new Error(res.data.message || 'Failed to fetch exam subjects');
    return res.data.data.subjects;
  },

  addExamSubject: async (examId: number, input: AddExamSubjectInput): Promise<ExamSubject> => {
    const res = await apiClient.post<ApiResponse<{ subject: ExamSubject }>>(`/exams/${examId}/subjects`, input);
    if (!res.data.data?.subject) throw new Error(res.data.message || 'Failed to add exam subject');
    return res.data.data.subject;
  },

  updateExamSubject: async (
    examId: number,
    subjectId: number,
    input: UpdateExamSubjectInput
  ): Promise<ExamSubject> => {
    const res = await apiClient.put<ApiResponse<{ subject: ExamSubject }>>(
      `/exams/${examId}/subjects/${subjectId}`,
      input
    );
    if (!res.data.data?.subject) throw new Error(res.data.message || 'Failed to update exam subject');
    return res.data.data.subject;
  },

  removeExamSubject: async (examId: number, subjectId: number): Promise<void> => {
    const res = await apiClient.delete<ApiResponse<null>>(`/exams/${examId}/subjects/${subjectId}`);
    if (!res.data.success) throw new Error(res.data.message || 'Failed to remove subject from exam');
  },
};

export default examService;
