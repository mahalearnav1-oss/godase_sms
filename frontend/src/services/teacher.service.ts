import apiClient from './api';
import { ApiResponse } from '../types/api';
import {
  Teacher,
  TeacherFilters,
  PaginatedTeachers,
  CreateTeacherInput,
  UpdateTeacherInput,
} from '../types/teacher';

export const teacherService = {
  /**
   * List paginated teachers with search and filter queries
   */
  getTeachers: async (filters: TeacherFilters = {}): Promise<PaginatedTeachers> => {
    const params = new URLSearchParams();
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());
    if (filters.search) params.append('search', filters.search);
    if (filters.status) params.append('status', filters.status);
    if (filters.sortBy) params.append('sortBy', filters.sortBy);
    if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);

    const response = await apiClient.get<ApiResponse<PaginatedTeachers>>(
      `/teachers?${params.toString()}`
    );
    if (!response.data.data) {
      throw new Error(response.data.message || 'Failed to fetch teachers list');
    }
    return response.data.data;
  },

  /**
   * Get single teacher by ID
   */
  getTeacherById: async (id: number): Promise<Teacher> => {
    const response = await apiClient.get<ApiResponse<{ teacher: Teacher }>>(
      `/teachers/${id}`
    );
    if (!response.data.data?.teacher) {
      throw new Error('Failed to retrieve teacher details');
    }
    return response.data.data.teacher;
  },

  /**
   * Create new teacher and associated user account
   */
  createTeacher: async (input: CreateTeacherInput): Promise<Teacher> => {
    const response = await apiClient.post<ApiResponse<{ teacher: Teacher }>>(
      '/teachers',
      input
    );
    if (!response.data.data?.teacher) {
      throw new Error(response.data.message || 'Failed to create teacher');
    }
    return response.data.data.teacher;
  },

  /**
   * Update teacher details
   */
  updateTeacher: async (
    id: number,
    input: UpdateTeacherInput
  ): Promise<Teacher> => {
    const response = await apiClient.put<ApiResponse<{ teacher: Teacher }>>(
      `/teachers/${id}`,
      input
    );
    if (!response.data.data?.teacher) {
      throw new Error(response.data.message || 'Failed to update teacher');
    }
    return response.data.data.teacher;
  },

  /**
   * Deactivate or activate a teacher
   */
  updateTeacherStatus: async (
    id: number,
    status: 'active' | 'inactive'
  ): Promise<Teacher> => {
    const response = await apiClient.patch<ApiResponse<{ teacher: Teacher }>>(
      `/teachers/${id}/status`,
      { status }
    );
    if (!response.data.data?.teacher) {
      throw new Error(response.data.message || 'Failed to update teacher status');
    }
    return response.data.data.teacher;
  },
};

export default teacherService;
