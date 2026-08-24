import React, { useState, useEffect, useCallback } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import PageHeader from '../../components/common/PageHeader';
import FilterToolbar from '../../components/common/FilterToolbar';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';
import {
  Bell,
  Plus,
  RefreshCw,
  AlertCircle,
  Eye,
  Edit3,
  Trash2,
  CheckCircle,
  Archive,
  Calendar,
  Inbox,
  BookOpen,
  FileCheck2,
  Clock,
  Sparkles,
  Megaphone,
} from 'lucide-react';
import { Notice, NoticeCategory, NoticeAudience, NoticePriority, NoticeStatus } from '../../types/notice';
import { noticeService } from '../../services/notice.service';
import NoticeModal from '../../components/admin/notices/NoticeModal';
import ViewNoticeModal from '../../components/admin/notices/ViewNoticeModal';
import DeleteNoticeDialog from '../../components/admin/notices/DeleteNoticeDialog';

export const NoticesPage: React.FC = () => {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [selectedAudience, setSelectedAudience] = useState<string>('');
  const [selectedPriority, setSelectedPriority] = useState<string>('');
  const [selectedStatus, setSelectedStatus] = useState<string>('');
  const [searchKeyword, setSearchKeyword] = useState<string>('');

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modals
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [editNotice, setEditNotice] = useState<Notice | null>(null);
  const [viewNotice, setViewNotice] = useState<Notice | null>(null);
  const [deleteNotice, setDeleteNotice] = useState<Notice | null>(null);

  const fetchNotices = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const res = await noticeService.getNotices({
        category: selectedCategory ? (selectedCategory as NoticeCategory) : undefined,
        target_audience: selectedAudience ? (selectedAudience as NoticeAudience) : undefined,
        priority: selectedPriority ? (selectedPriority as NoticePriority) : undefined,
        status: selectedStatus ? (selectedStatus as NoticeStatus) : undefined,
        search: searchKeyword.trim() || undefined,
        limit: 100,
      });
      setNotices(res.notices || []);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to load notices');
    } finally {
      setIsLoading(false);
    }
  }, [selectedCategory, selectedAudience, selectedPriority, selectedStatus, searchKeyword]);

  useEffect(() => {
    fetchNotices();
  }, [fetchNotices]);

  const handleStatusChange = async (noticeId: number, newStatus: NoticeStatus) => {
    try {
      await noticeService.updateStatus(noticeId, newStatus);
      fetchNotices();
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to update notice status');
    }
  };

  const handleClearFilters = () => {
    setSelectedCategory('');
    setSelectedAudience('');
    setSelectedPriority('');
    setSelectedStatus('');
    setSearchKeyword('');
  };

  const activeFilterCount = [
    selectedCategory,
    selectedAudience,
    selectedPriority,
    selectedStatus,
    searchKeyword,
  ].filter(Boolean).length;

  const getCategoryBadge = (category?: string) => {
    switch (category) {
      case 'academic':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-cyan-50 text-cyan-800 border border-cyan-200/80">
            <BookOpen className="w-3 h-3 text-cyan-600" />
            <span>Academic</span>
          </span>
        );
      case 'examination':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-800 border border-slate-300">
            <FileCheck2 className="w-3 h-3 text-slate-600" />
            <span>Examination</span>
          </span>
        );
      case 'attendance':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200/80">
            <Clock className="w-3 h-3 text-amber-600" />
            <span>Attendance</span>
          </span>
        );
      case 'event':
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200/80">
            <Sparkles className="w-3 h-3 text-emerald-600" />
            <span>Event</span>
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">
            <Megaphone className="w-3 h-3 text-slate-500" />
            <span>General</span>
          </span>
        );
    }
  };

  const getAudienceBadge = (audience?: string) => {
    switch (audience) {
      case 'students':
        return <span className="text-teal-700 font-medium text-[11px]">Students Only</span>;
      case 'teachers':
        return <span className="text-slate-700 font-medium text-[11px]">Faculty Only</span>;
      default:
        return <span className="text-slate-600 font-medium text-[11px]">All Campus</span>;
    }
  };

  const getPriorityLeftBorder = (priority: string) => {
    switch (priority) {
      case 'urgent':
        return 'border-l-4 border-l-rose-500';
      case 'important':
        return 'border-l-3 border-l-amber-400';
      default:
        return 'border-l-3 border-l-slate-300';
    }
  };

  return (
    <AdminLayout title="Notice Board">
      <div className="space-y-5">
        
        {/* Modern Page Header */}
        <PageHeader
          eyebrow="COMMUNICATION & BROADCAST"
          title="Notice Board & Announcements"
          description="Publish and manage campus circulars, examination announcements, and emergency notices with audience isolation."
          icon={Bell}
          actions={
            <div className="flex items-center gap-2">
              <button
                onClick={() => fetchNotices()}
                className="btn-secondary"
                title="Refresh notices"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
              <button
                onClick={() => {
                  setEditNotice(null);
                  setIsModalOpen(true);
                }}
                className="btn-primary"
              >
                <Plus className="w-4 h-4" />
                <span>Create Notice</span>
              </button>
            </div>
          }
        />

        {/* Streamlined Filter Toolbar */}
        <FilterToolbar
          searchValue={searchKeyword}
          onSearchChange={setSearchKeyword}
          searchPlaceholder="Search notices by title, content, keywords..."
          activeFilterCount={activeFilterCount}
          onClearFilters={handleClearFilters}
          totalResults={notices.length}
          filters={
            <>
              {/* Category Filter */}
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="text-xs px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                aria-label="Filter by category"
              >
                <option value="">All Categories</option>
                <option value="general">General</option>
                <option value="academic">Academic</option>
                <option value="examination">Examination</option>
                <option value="attendance">Attendance</option>
                <option value="event">Event</option>
              </select>

              {/* Audience Filter */}
              <select
                value={selectedAudience}
                onChange={(e) => setSelectedAudience(e.target.value)}
                className="text-xs px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                aria-label="Filter by target audience"
              >
                <option value="">All Audiences</option>
                <option value="all">All Campus</option>
                <option value="students">Students Only</option>
                <option value="teachers">Faculty Only</option>
              </select>

              {/* Priority Filter */}
              <select
                value={selectedPriority}
                onChange={(e) => setSelectedPriority(e.target.value)}
                className="text-xs px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                aria-label="Filter by priority"
              >
                <option value="">All Priorities</option>
                <option value="normal">Normal</option>
                <option value="important">Important</option>
                <option value="urgent">Urgent</option>
              </select>

              {/* Status Filter */}
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="text-xs px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                aria-label="Filter by status"
              >
                <option value="">All Statuses</option>
                <option value="draft">Draft</option>
                <option value="published">Published</option>
                <option value="archived">Archived</option>
              </select>
            </>
          }
        />

        {/* Error Alert */}
        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center justify-between">
            <div className="flex items-center gap-2">
              <AlertCircle className="w-4 h-4 shrink-0" />
              <span>{errorMessage}</span>
            </div>
            <button
              onClick={() => fetchNotices()}
              className="px-2.5 py-1 bg-rose-100 hover:bg-rose-200 font-bold rounded-lg"
            >
              Retry
            </button>
          </div>
        )}

        {/* Notice List Container */}
        {isLoading ? (
          <div className="p-16 text-center text-xs text-slate-500 bg-white border border-slate-200 rounded-xl flex items-center justify-center gap-2 shadow-sm">
            <RefreshCw className="w-4 h-4 animate-spin text-teal-600" />
            <span>Loading campus notices...</span>
          </div>
        ) : notices.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title="No notices found"
            description="No institutional notices match your selected filters. Try resetting the criteria or publish a new announcement."
            action={
              activeFilterCount > 0 ? (
                <button onClick={handleClearFilters} className="btn-secondary">
                  Clear Filters
                </button>
              ) : (
                <button
                  onClick={() => {
                    setEditNotice(null);
                    setIsModalOpen(true);
                  }}
                  className="btn-primary"
                >
                  <Plus className="w-4 h-4" />
                  <span>Create First Notice</span>
                </button>
              )
            }
          />
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            
            {/* Desktop Table View */}
            <div className="hidden md:block overflow-x-auto">
              <table className="sms-table">
                <thead>
                  <tr>
                    <th className="py-3 px-4 w-[38%]">Announcement Title & Overview</th>
                    <th className="py-3 px-3">Category</th>
                    <th className="py-3 px-3">Audience</th>
                    <th className="py-3 px-3">Priority</th>
                    <th className="py-3 px-3">Published Date</th>
                    <th className="py-3 px-3">Status</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {notices.map((n) => (
                    <tr
                      key={n.id}
                      className={`hover:bg-slate-50/80 transition-colors ${getPriorityLeftBorder(n.priority)}`}
                    >
                      {/* Notice Title & Preview */}
                      <td className="py-3 px-4">
                        <button
                          onClick={() => setViewNotice(n)}
                          className="text-left font-bold text-slate-900 hover:text-teal-700 transition-colors block text-xs leading-snug line-clamp-1"
                        >
                          {n.title}
                        </button>
                        <div className="text-[11px] text-slate-500 line-clamp-1 mt-0.5">
                          {n.content}
                        </div>
                      </td>

                      {/* Category Badge */}
                      <td className="py-3 px-3">
                        {getCategoryBadge(n.category)}
                      </td>

                      {/* Audience */}
                      <td className="py-3 px-3">
                        {getAudienceBadge(n.target_audience || n.audience)}
                      </td>

                      {/* Priority */}
                      <td className="py-3 px-3">
                        <StatusBadge status={n.priority} size="sm" />
                      </td>

                      {/* Date / Author */}
                      <td className="py-3 px-3 text-[11px]">
                        <div className="text-slate-800 font-medium">
                          {n.publish_date || n.published_at
                            ? new Date(n.publish_date || n.published_at!).toLocaleDateString('en-US', {
                                month: 'short',
                                day: 'numeric',
                                year: 'numeric',
                              })
                            : 'Draft Mode'}
                        </div>
                        <div className="text-[10px] text-slate-400">
                          {n.author?.username || 'Admin'}
                        </div>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-3">
                        <StatusBadge status={n.status} size="sm" />
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => setViewNotice(n)}
                            className="btn-ghost"
                            title="View Notice Details"
                            aria-label="View Notice Details"
                          >
                            <Eye className="w-3.5 h-3.5 text-slate-500 hover:text-teal-700" />
                          </button>
                          <button
                            onClick={() => {
                              setEditNotice(n);
                              setIsModalOpen(true);
                            }}
                            className="btn-ghost"
                            title="Edit Notice"
                            aria-label="Edit Notice"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-slate-500 hover:text-amber-600" />
                          </button>

                          {n.status !== 'published' && (
                            <button
                              onClick={() => handleStatusChange(n.id, 'published')}
                              className="btn-ghost"
                              title="Publish Live"
                              aria-label="Publish Live"
                            >
                              <CheckCircle className="w-3.5 h-3.5 text-slate-500 hover:text-emerald-600" />
                            </button>
                          )}

                          {n.status !== 'archived' && (
                            <button
                              onClick={() => handleStatusChange(n.id, 'archived')}
                              className="btn-ghost"
                              title="Archive Notice"
                              aria-label="Archive Notice"
                            >
                              <Archive className="w-3.5 h-3.5 text-slate-500 hover:text-slate-700" />
                            </button>
                          )}

                          <button
                            onClick={() => setDeleteNotice(n)}
                            className="btn-ghost"
                            title="Delete Notice"
                            aria-label="Delete Notice"
                          >
                            <Trash2 className="w-3.5 h-3.5 text-slate-500 hover:text-rose-600" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Mobile & Tablet Card Layout */}
            <div className="md:hidden divide-y divide-slate-100">
              {notices.map((n) => (
                <div
                  key={n.id}
                  className={`p-4 space-y-2.5 ${getPriorityLeftBorder(n.priority)}`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <button
                      onClick={() => setViewNotice(n)}
                      className="font-bold text-slate-900 text-xs text-left leading-snug hover:text-teal-700"
                    >
                      {n.title}
                    </button>
                    <StatusBadge status={n.status} size="sm" />
                  </div>

                  <p className="text-xs text-slate-500 line-clamp-2 leading-relaxed">
                    {n.content}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                    {getCategoryBadge(n.category)}
                    {getAudienceBadge(n.target_audience || n.audience)}
                    <StatusBadge status={n.priority} size="sm" />
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-100 text-[11px] text-slate-400">
                    <div className="flex items-center gap-1">
                      <Calendar className="w-3 h-3" />
                      <span>
                        {n.publish_date || n.published_at
                          ? new Date(n.publish_date || n.published_at!).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                            })
                          : 'Draft'}
                      </span>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setViewNotice(n)}
                        className="p-1 text-slate-500 hover:text-teal-700"
                        title="View"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => {
                          setEditNotice(n);
                          setIsModalOpen(true);
                        }}
                        className="p-1 text-slate-500 hover:text-amber-600"
                        title="Edit"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        onClick={() => setDeleteNotice(n)}
                        className="p-1 text-slate-500 hover:text-rose-600"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

          </div>
        )}

      </div>

      {/* Modals */}
      <NoticeModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        onSuccess={fetchNotices}
        editNotice={editNotice}
      />

      <ViewNoticeModal
        isOpen={Boolean(viewNotice)}
        onClose={() => setViewNotice(null)}
        notice={viewNotice}
      />

      <DeleteNoticeDialog
        isOpen={Boolean(deleteNotice)}
        onClose={() => setDeleteNotice(null)}
        onSuccess={fetchNotices}
        notice={deleteNotice}
      />
    </AdminLayout>
  );
};

export default NoticesPage;
