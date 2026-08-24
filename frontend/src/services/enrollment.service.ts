import apiClient from './api';
import { ApiResponse } from '../types/api';
import {
  Enrollment,
  CreateEnrollmentInput,
  TransferEnrollmentInput,
  PaginatedEnrollments,
  EnrollmentStatus,
} from '../types/enrollment';

export const enrollmentService = {
  getEnrollments: async (params: {
    page?: number;
    limit?: number;
    search?: string;
    academicYear?: string;
    classId?: number;
    courseId?: number;
    status?: string;
  } = {}): Promise<PaginatedEnrollments> => {
    const q = new URLSearchParams();
    if (params.page) q.append('page', params.page.toString());
    if (params.limit) q.append('limit', params.limit.toString());
    if (params.search) q.append('search', params.search);
    if (params.academicYear) q.append('academicYear', params.academicYear);
    if (params.classId) q.append('classId', params.classId.toString());
    if (params.courseId) q.append('courseId', params.courseId.toString());
    if (params.status) q.append('status', params.status);

    const res = await apiClient.get<ApiResponse<PaginatedEnrollments>>(`/enrollments?${q.toString()}`);
    if (!res.data.data) throw new Error(res.data.message || 'Failed to fetch enrollments');
    return res.data.data;
  },

  getEnrollmentById: async (id: number): Promise<Enrollment> => {
    const res = await apiClient.get<ApiResponse<{ enrollment: Enrollment }>>(`/enrollments/${id}`);
    if (!res.data.data?.enrollment) throw new Error('Enrollment not found');
    return res.data.data.enrollment;
  },

  createEnrollment: async (input: CreateEnrollmentInput): Promise<Enrollment> => {
    const res = await apiClient.post<ApiResponse<{ enrollment: Enrollment }>>('/enrollments', input);
    if (!res.data.data?.enrollment) throw new Error(res.data.message || 'Failed to create enrollment');
    return res.data.data.enrollment;
  },

  transferStudent: async (id: number, input: TransferEnrollmentInput): Promise<Enrollment> => {
    const res = await apiClient.put<ApiResponse<{ enrollment: Enrollment }>>(`/enrollments/${id}`, input);
    if (!res.data.data?.enrollment) throw new Error(res.data.message || 'Failed to transfer student');
    return res.data.data.enrollment;
  },

  updateEnrollmentStatus: async (id: number, status: EnrollmentStatus): Promise<Enrollment> => {
    const res = await apiClient.patch<ApiResponse<{ enrollment: Enrollment }>>(`/enrollments/${id}/status`, { status });
    if (!res.data.data?.enrollment) throw new Error(res.data.message || 'Failed to update enrollment status');
    return res.data.data.enrollment;
  },
};

export default enrollmentService;
