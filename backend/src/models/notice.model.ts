import { RowDataPacket } from 'mysql2';

export type NoticeCategory = 'general' | 'academic' | 'examination' | 'attendance' | 'event';
export type NoticeAudience = 'all' | 'students' | 'teachers';
export type NoticePriority = 'normal' | 'important' | 'urgent';
export type NoticeStatus = 'draft' | 'published' | 'archived';

export interface NoticeAuthorSummary {
  id: number;
  username: string;
  role: string;
}

export interface Notice {
  id: number;
  title: string;
  content: string;
  category: NoticeCategory;
  priority: NoticePriority;
  target_audience: NoticeAudience;
  audience?: NoticeAudience; // Backward compatibility alias
  publish_date: string | null;
  published_at?: string | null; // Backward compatibility alias
  expiry_date?: string | null;
  created_by: number;
  author?: NoticeAuthorSummary;
  status: NoticeStatus;
  created_at: string;
  updated_at: string;
}

export interface NoticeRow extends RowDataPacket {
  id: number;
  title: string;
  content: string;
  category: NoticeCategory;
  priority: NoticePriority;
  target_audience: NoticeAudience;
  publish_date: string | null;
  expiry_date: string | null;
  created_by: number;
  status: NoticeStatus;
  created_at: string;
  updated_at: string;
  // Joined Author
  author_username?: string;
  author_role?: string;
}

export interface CreateNoticeInput {
  title: string;
  content: string;
  category?: NoticeCategory;
  priority: NoticePriority;
  target_audience?: NoticeAudience;
  audience?: NoticeAudience; // Support both names
  publish_date?: string | null;
  expiry_date?: string | null;
  status?: NoticeStatus;
}

export interface UpdateNoticeInput {
  title?: string;
  content?: string;
  category?: NoticeCategory;
  priority?: NoticePriority;
  target_audience?: NoticeAudience;
  audience?: NoticeAudience;
  publish_date?: string | null;
  expiry_date?: string | null;
  status?: NoticeStatus;
}

export interface UpdateNoticeStatusInput {
  status: NoticeStatus;
}

export interface NoticeFilters {
  page?: number;
  limit?: number;
  category?: NoticeCategory;
  priority?: NoticePriority;
  target_audience?: NoticeAudience;
  audience?: NoticeAudience;
  status?: NoticeStatus;
  search?: string;
}

export interface PaginatedNotices {
  notices: Notice[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
