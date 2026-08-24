import apiClient from './api';
import { ApiResponse } from '../types/api';
import {
  TimetableSlot,
  CreateTimetableInput,
  UpdateTimetableInput,
  TimetableFilters,
  PaginatedTimetable,
} from '../types/timetable';

export const timetableService = {
  getTimetable: async (params: TimetableFilters = {}): Promise<PaginatedTimetable> => {
    const q = new URLSearchParams();
    if (params.page) q.append('page', params.page.toString());
    if (params.limit) q.append('limit', params.limit.toString());
    if (params.classId) q.append('classId', params.classId.toString());
    if (params.teacherId) q.append('teacherId', params.teacherId.toString());
    if (params.subjectId) q.append('subjectId', params.subjectId.toString());
    if (params.day) q.append('day', params.day);
    if (params.status) q.append('status', params.status);
    if (params.search) q.append('search', params.search);

    const res = await apiClient.get<ApiResponse<PaginatedTimetable>>(`/timetable?${q.toString()}`);
    if (!res.data.data) throw new Error(res.data.message || 'Failed to fetch timetable');
    return res.data.data;
  },

  getTimetableById: async (id: number): Promise<TimetableSlot> => {
    const res = await apiClient.get<ApiResponse<{ slot: TimetableSlot }>>(`/timetable/${id}`);
    if (!res.data.data?.slot) throw new Error('Timetable slot not found');
    return res.data.data.slot;
  },

  createTimetableSlot: async (input: CreateTimetableInput): Promise<TimetableSlot> => {
    const res = await apiClient.post<ApiResponse<{ slot: TimetableSlot }>>('/timetable', input);
    if (!res.data.data?.slot) throw new Error(res.data.message || 'Failed to create timetable slot');
    return res.data.data.slot;
  },

  updateTimetableSlot: async (id: number, input: UpdateTimetableInput): Promise<TimetableSlot> => {
    const res = await apiClient.put<ApiResponse<{ slot: TimetableSlot }>>(`/timetable/${id}`, input);
    if (!res.data.data?.slot) throw new Error(res.data.message || 'Failed to update timetable slot');
    return res.data.data.slot;
  },

  deleteTimetableSlot: async (id: number): Promise<void> => {
    const res = await apiClient.delete<ApiResponse<null>>(`/timetable/${id}`);
    if (!res.data.success) throw new Error(res.data.message || 'Failed to delete timetable slot');
  },
};

export default timetableService;
