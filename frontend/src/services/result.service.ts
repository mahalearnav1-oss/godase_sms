import apiClient from './api';
import { ApiResponse } from '../types/api';
import { StudentExamResult, ResultSummaryMetrics } from '../types/result';

export const resultService = {
  getStudentResults: async (
    studentId: number,
    examId?: number
  ): Promise<{ results?: StudentExamResult[]; result?: StudentExamResult }> => {
    const q = examId ? `?examId=${examId}` : '';
    const res = await apiClient.get<ApiResponse<{ results?: StudentExamResult[]; result?: StudentExamResult }>>(
      `/results/student/${studentId}${q}`
    );
    if (!res.data.data) throw new Error(res.data.message || 'Failed to fetch student results');
    return res.data.data;
  },

  getResultSummary: async (params: {
    examId?: number;
    classId?: number;
    studentId?: number;
  } = {}): Promise<ResultSummaryMetrics> => {
    const q = new URLSearchParams();
    if (params.examId) q.append('examId', params.examId.toString());
    if (params.classId) q.append('classId', params.classId.toString());
    if (params.studentId) q.append('studentId', params.studentId.toString());

    const res = await apiClient.get<ApiResponse<ResultSummaryMetrics>>(`/results/summary?${q.toString()}`);
    if (!res.data.data) throw new Error(res.data.message || 'Failed to calculate result summary');
    return res.data.data;
  },
};

export default resultService;
