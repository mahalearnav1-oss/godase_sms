import api from './api';
import {
  Notice,
  CreateNoticeInput,
  UpdateNoticeInput,
  NoticeFilters,
  PaginatedNotices,
  NoticeStatus,
} from '../types/notice';

export const noticeService = {
  getNotices: async (params?: NoticeFilters): Promise<PaginatedNotices> => {
    const res = await api.get('/notices', { params });
    return res.data.data;
  },

  getNoticeById: async (id: number): Promise<Notice> => {
    const res = await api.get(`/notices/${id}`);
    return res.data.data.notice;
  },

  createNotice: async (data: CreateNoticeInput): Promise<Notice> => {
    const res = await api.post('/notices', data);
    return res.data.data.notice;
  },

  updateNotice: async (id: number, data: UpdateNoticeInput): Promise<Notice> => {
    const res = await api.put(`/notices/${id}`, data);
    return res.data.data.notice;
  },

  updateStatus: async (id: number, status: NoticeStatus): Promise<Notice> => {
    const res = await api.patch(`/notices/${id}/status`, { status });
    return res.data.data.notice;
  },

  deleteNotice: async (id: number): Promise<void> => {
    await api.delete(`/notices/${id}`);
  },
};
