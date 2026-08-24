import apiClient from './api';
import { ApiResponse } from '../types/api';
import {
  Attendance,
  CreateAttendanceInput,
  BulkAttendanceInput,
  UpdateAttendanceInput,
  AttendanceFilters,
  AttendanceSummary,
  PaginatedAttendance,
} from '../types/attendance';

export const attendanceService = {
  getAttendance: async (params: AttendanceFilters = {}): Promise<PaginatedAttendance> => {
    const q = new URLSearchParams();
    if (params.page) q.append('page', params.page.toString());
    if (params.limit) q.append('limit', params.limit.toString());
    if (params.studentId) q.append('studentId', params.studentId.toString());
    if (params.classId) q.append('classId', params.classId.toString());
    if (params.subjectId) q.append('subjectId', params.subjectId.toString());
    if (params.date) q.append('date', params.date);
    if (params.startDate) q.append('startDate', params.startDate);
    if (params.endDate) q.append('endDate', params.endDate);
    if (params.status) q.append('status', params.status);

    const res = await apiClient.get<ApiResponse<PaginatedAttendance>>(`/attendance?${q.toString()}`);
    if (!res.data.data) throw new Error(res.data.message || 'Failed to retrieve attendance records');
    return res.data.data;
  },

  getAttendanceById: async (id: number): Promise<Attendance> => {
    const res = await apiClient.get<ApiResponse<{ attendance: Attendance }>>(`/attendance/${id}`);
    if (!res.data.data?.attendance) throw new Error('Attendance record not found');
    return res.data.data.attendance;
  },

  getSummary: async (params: {
    studentId?: number;
    classId?: number;
    subjectId?: number;
    startDate?: string;
    endDate?: string;
  } = {}): Promise<AttendanceSummary> => {
    const q = new URLSearchParams();
    if (params.studentId) q.append('studentId', params.studentId.toString());
    if (params.classId) q.append('classId', params.classId.toString());
    if (params.subjectId) q.append('subjectId', params.subjectId.toString());
    if (params.startDate) q.append('startDate', params.startDate);
    if (params.endDate) q.append('endDate', params.endDate);

    const res = await apiClient.get<ApiResponse<AttendanceSummary>>(`/attendance/summary?${q.toString()}`);
    if (!res.data.data) throw new Error(res.data.message || 'Failed to calculate attendance summary');
    return res.data.data;
  },

  createAttendance: async (input: CreateAttendanceInput): Promise<Attendance> => {
    const res = await apiClient.post<ApiResponse<{ attendance: Attendance }>>('/attendance', input);
    if (!res.data.data?.attendance) throw new Error(res.data.message || 'Failed to create attendance record');
    return res.data.data.attendance;
  },

  createBulkAttendance: async (
    input: BulkAttendanceInput
  ): Promise<{ message: string; count: number; records: Attendance[] }> => {
    const res = await apiClient.post<ApiResponse<{ message: string; count: number; records: Attendance[] }>>(
      '/attendance/bulk',
      input
    );
    if (!res.data.data) throw new Error(res.data.message || 'Failed to submit bulk attendance');
    return res.data.data;
  },

  updateAttendance: async (id: number, input: UpdateAttendanceInput): Promise<Attendance> => {
    const res = await apiClient.put<ApiResponse<{ attendance: Attendance }>>(`/attendance/${id}`, input);
    if (!res.data.data?.attendance) throw new Error(res.data.message || 'Failed to update attendance record');
    return res.data.data.attendance;
  },

  deleteAttendance: async (id: number): Promise<void> => {
    const res = await apiClient.delete<ApiResponse<null>>(`/attendance/${id}`);
    if (!res.data.success) throw new Error(res.data.message || 'Failed to delete attendance record');
  },
};

export default attendanceService;
