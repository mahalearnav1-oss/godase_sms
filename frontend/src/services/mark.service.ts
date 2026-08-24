import apiClient from './api';
import { ApiResponse } from '../types/api';
import {
  StudentMark,
  CreateMarkInput,
  BulkMarkInput,
  UpdateMarkInput,
  MarkFilters,
} from '../types/mark';

export const markService = {
  getMarks: async (params: MarkFilters = {}): Promise<{ marks: StudentMark[]; count: number }> => {
    const q = new URLSearchParams();
    if (params.page) q.append('page', params.page.toString());
    if (params.limit) q.append('limit', params.limit.toString());
    if (params.examId) q.append('examId', params.examId.toString());
    if (params.studentId) q.append('studentId', params.studentId.toString());
    if (params.classId) q.append('classId', params.classId.toString());
    if (params.subjectId) q.append('subjectId', params.subjectId.toString());

    const res = await apiClient.get<ApiResponse<{ marks: StudentMark[]; count: number }>>(`/marks?${q.toString()}`);
    if (!res.data.data) throw new Error(res.data.message || 'Failed to fetch marks');
    return res.data.data;
  },

  getMarkById: async (id: number): Promise<StudentMark> => {
    const res = await apiClient.get<ApiResponse<{ mark: StudentMark }>>(`/marks/${id}`);
    if (!res.data.data?.mark) throw new Error('Mark not found');
    return res.data.data.mark;
  },

  createMark: async (input: CreateMarkInput): Promise<StudentMark> => {
    const res = await apiClient.post<ApiResponse<{ mark: StudentMark }>>('/marks', input);
    if (!res.data.data?.mark) throw new Error(res.data.message || 'Failed to record marks');
    return res.data.data.mark;
  },

  createBulkMarks: async (input: BulkMarkInput): Promise<{ message: string; count: number }> => {
    const res = await apiClient.post<ApiResponse<{ message: string; count: number }>>('/marks/bulk', input);
    if (!res.data.data) throw new Error(res.data.message || 'Failed to record bulk marks');
    return res.data.data;
  },

  updateMark: async (id: number, input: UpdateMarkInput): Promise<StudentMark> => {
    const res = await apiClient.put<ApiResponse<{ mark: StudentMark }>>(`/marks/${id}`, input);
    if (!res.data.data?.mark) throw new Error(res.data.message || 'Failed to update marks');
    return res.data.data.mark;
  },
};

export default markService;
