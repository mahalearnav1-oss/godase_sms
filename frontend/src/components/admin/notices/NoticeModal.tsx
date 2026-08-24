import React, { useState, useEffect } from 'react';
import { X, Bell, AlertCircle, RefreshCw } from 'lucide-react';
import {
  Notice,
  NoticeCategory,
  NoticeAudience,
  NoticePriority,
  NoticeStatus,
  CreateNoticeInput,
  UpdateNoticeInput,
} from '../../../types/notice';
import { noticeService } from '../../../services/notice.service';

interface NoticeModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  editNotice?: Notice | null;
}

export const NoticeModal: React.FC<NoticeModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
  editNotice,
}) => {
  const [title, setTitle] = useState<string>('');
  const [content, setContent] = useState<string>('');
  const [category, setCategory] = useState<NoticeCategory>('general');
  const [targetAudience, setTargetAudience] = useState<NoticeAudience>('all');
  const [priority, setPriority] = useState<NoticePriority>('normal');
  const [status, setStatus] = useState<NoticeStatus>('draft');

  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  useEffect(() => {
    if (editNotice) {
      setTitle(editNotice.title);
      setContent(editNotice.content);
      setCategory(editNotice.category || 'general');
      setTargetAudience(editNotice.target_audience || editNotice.audience || 'all');
      setPriority(editNotice.priority);
      setStatus(editNotice.status);
    } else {
      setTitle('');
      setContent('');
      setCategory('general');
      setTargetAudience('all');
      setPriority('normal');
      setStatus('draft');
    }
    setErrorMessage(null);
  }, [editNotice, isOpen]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      setErrorMessage('Notice title and content are required');
      return;
    }

    setIsLoading(true);
    setErrorMessage(null);

    try {
      if (editNotice) {
        const updateInput: UpdateNoticeInput = {
          title: title.trim(),
          content: content.trim(),
          category,
          target_audience: targetAudience,
          audience: targetAudience,
          priority,
          status,
        };
        await noticeService.updateNotice(editNotice.id, updateInput);
      } else {
        const createInput: CreateNoticeInput = {
          title: title.trim(),
          content: content.trim(),
          category,
          target_audience: targetAudience,
          audience: targetAudience,
          priority,
          status,
        };
        await noticeService.createNotice(createInput);
      }

      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to save notice');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
        
        {/* Modal Header */}
        <div className="px-6 py-4 bg-slate-50 border-b border-slate-200 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-teal-50 text-teal-700 border border-teal-200/80 rounded-xl">
              <Bell className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {editNotice ? 'Edit Announcement' : 'Create Notice Announcement'}
              </h3>
              <p className="text-xs text-slate-500">
                Broadcast institutional news to faculty and students.
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          
          {errorMessage && (
            <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-start gap-2.5">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <div className="flex-1 font-medium">{errorMessage}</div>
            </div>
          )}

          {/* Title */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Notice Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. End Semester Examination Schedule Released"
              disabled={isLoading}
              maxLength={200}
              className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
              required
            />
          </div>

          {/* Category & Audience */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Category <span className="text-rose-500">*</span>
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as NoticeCategory)}
                disabled={isLoading}
                className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
              >
                <option value="general">General</option>
                <option value="academic">Academic</option>
                <option value="examination">Examination</option>
                <option value="attendance">Attendance</option>
                <option value="event">Event</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Target Audience <span className="text-rose-500">*</span>
              </label>
              <select
                value={targetAudience}
                onChange={(e) => setTargetAudience(e.target.value as NoticeAudience)}
                disabled={isLoading}
                className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
              >
                <option value="all">Everyone (All Campus)</option>
                <option value="students">Students Only</option>
                <option value="teachers">Faculty Only</option>
              </select>
            </div>
          </div>

          {/* Priority & Status */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Priority Level <span className="text-rose-500">*</span>
              </label>
              <select
                value={priority}
                onChange={(e) => setPriority(e.target.value as NoticePriority)}
                disabled={isLoading}
                className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
              >
                <option value="normal">Normal</option>
                <option value="important">Important</option>
                <option value="urgent">Urgent</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Publication Status
              </label>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as NoticeStatus)}
                disabled={isLoading}
                className="w-full text-xs px-3 py-2 bg-white border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-500 focus:outline-hidden"
              >
                <option value="draft">Draft (Hidden)</option>
                <option value="published">Published (Live)</option>
                <option value="archived">Archived</option>
              </select>
            </div>
          </div>

          {/* Content */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-1">
              Notice Content & Announcements <span className="text-rose-500">*</span>
            </label>
            <textarea
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Enter detailed notice message, dates, instructions, or meeting information..."
              rows={5}
              disabled={isLoading}
              className="w-full text-xs p-3 bg-white border border-slate-300 rounded-xl focus:bg-white focus:ring-2 focus:ring-teal-500 focus:outline-hidden leading-relaxed"
              required
            />
          </div>

          {/* Footer */}
          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-2.5">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary"
            >
              {isLoading && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
              <span>{editNotice ? 'Update Announcement' : 'Publish Announcement'}</span>
            </button>
          </div>

        </form>
      </div>
    </div>
  );
};

export default NoticeModal;
