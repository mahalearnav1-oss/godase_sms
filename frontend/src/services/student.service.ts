import apiClient from './api';
import { ApiResponse } from '../types/api';
import {
  Student,
  StudentFilters,
  PaginatedStudents,
  CreateStudentInput,
  UpdateStudentInput,
} from '../types/student';

export const studentService = {
  /**
   * List paginated students with search and filter queries
   */
  getStudents: async (filters: StudentFilters = {}): Promise<PaginatedStudents> => {
    const params = new URLSearchParams();
    if (filters.page) params.append('page', filters.page.toString());
    if (filters.limit) params.append('limit', filters.limit.toString());
    if (filters.search) params.append('search', filters.search);
    if (filters.status) params.append('status', filters.status);
    if (filters.sortBy) params.append('sortBy', filters.sortBy);
    if (filters.sortOrder) params.append('sortOrder', filters.sortOrder);

    const response = await apiClient.get<ApiResponse<PaginatedStudents>>(
      `/students?${params.toString()}`
    );
    if (!response.data.data) {
      throw new Error(response.data.message || 'Failed to fetch students list');
    }
    return response.data.data;
  },

  /**
   * Get single student by ID
   */
  getStudentById: async (id: number): Promise<Student> => {
    const response = await apiClient.get<ApiResponse<{ student: Student }>>(
      `/students/${id}`
    );
    if (!response.data.data?.student) {
      throw new Error('Failed to retrieve student details');
    }
    return response.data.data.student;
  },

  /**
   * Create new student and associated user account
   */
  createStudent: async (input: CreateStudentInput): Promise<Student> => {
    const response = await apiClient.post<ApiResponse<{ student: Student }>>(
      '/students',
      input
    );
    if (!response.data.data?.student) {
      throw new Error(response.data.message || 'Failed to create student');
    }
    return response.data.data.student;
  },

  /**
   * Update student details
   */
  updateStudent: async (
    id: number,
    input: UpdateStudentInput
  ): Promise<Student> => {
    const response = await apiClient.put<ApiResponse<{ student: Student }>>(
      `/students/${id}`,
      input
    );
    if (!response.data.data?.student) {
      throw new Error(response.data.message || 'Failed to update student');
    }
    return response.data.data.student;
  },

  /**
   * Deactivate or activate a student
   */
  updateStudentStatus: async (
    id: number,
    status: 'active' | 'inactive'
  ): Promise<Student> => {
    const response = await apiClient.patch<ApiResponse<{ student: Student }>>(
      `/students/${id}/status`,
      { status }
    );
    if (!response.data.data?.student) {
      throw new Error(response.data.message || 'Failed to update student status');
    }
    return response.data.data.student;
  },
};

export default studentService;
