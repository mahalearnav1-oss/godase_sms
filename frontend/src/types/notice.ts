export type NoticeCategory = 'general' | 'academic' | 'examination' | 'attendance' | 'event';
export type NoticeAudience = 'all' | 'students' | 'teachers';
export type NoticePriority = 'normal' | 'important' | 'urgent';
export type NoticeStatus = 'draft' | 'published' | 'archived';

export interface NoticeAuthor {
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
  audience?: NoticeAudience; // Compatibility alias
  publish_date: string | null;
  published_at?: string | null; // Compatibility alias
  expiry_date?: string | null;
  created_by: number;
  author?: NoticeAuthor;
  status: NoticeStatus;
  created_at: string;
  updated_at: string;
}

export interface CreateNoticeInput {
  title: string;
  content: string;
  category?: NoticeCategory;
  priority: NoticePriority;
  target_audience?: NoticeAudience;
  audience?: NoticeAudience;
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

export interface NoticeFilters {
  page?: number;
  limit?: number;
  category?: NoticeCategory;
  target_audience?: NoticeAudience;
  audience?: NoticeAudience;
  priority?: NoticePriority;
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
