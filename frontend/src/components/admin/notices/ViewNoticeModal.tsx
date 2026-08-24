import React from 'react';
import { X, Calendar, User } from 'lucide-react';
import { Notice } from '../../../types/notice';
import StatusBadge from '../../common/StatusBadge';

interface ViewNoticeModalProps {
  isOpen: boolean;
  onClose: () => void;
  notice: Notice | null;
}

export const ViewNoticeModal: React.FC<ViewNoticeModalProps> = ({
  isOpen,
  onClose,
  notice,
}) => {
  if (!isOpen || !notice) return null;

  const getCategoryBadge = (category: string) => {
    switch (category) {
      case 'academic':
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-cyan-50 text-cyan-800 border border-cyan-200/80">Academic</span>;
      case 'examination':
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-800 border border-slate-300">Examination</span>;
      case 'attendance':
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-amber-50 text-amber-800 border border-amber-200/80">Attendance</span>;
      case 'event':
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200/80">Event</span>;
      default:
        return <span className="px-2 py-0.5 rounded-md text-[10px] font-semibold bg-slate-100 text-slate-700 border border-slate-200">General</span>;
    }
  };

  const getAudienceLabel = (audience?: string) => {
    switch (audience) {
      case 'students':
        return <span className="text-teal-700 font-semibold">Students Only</span>;
      case 'teachers':
        return <span className="text-slate-700 font-semibold">Faculty Only</span>;
      default:
        return <span className="text-slate-600 font-semibold">All Campus</span>;
    }
  };

  const displayDate = notice.publish_date || notice.published_at;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-lg w-full shadow-2xl border border-slate-200 overflow-hidden">
        
        {/* Header */}
        <div className="p-6 bg-slate-50 border-b border-slate-200 flex items-start justify-between">
          <div className="space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={notice.priority} size="sm" />
              {getCategoryBadge(notice.category)}
              <span className="text-[11px] text-slate-500 font-medium">
                Audience: {getAudienceLabel(notice.target_audience || notice.audience)}
              </span>
            </div>
            <h3 className="text-base font-bold text-slate-900 leading-snug">
              {notice.title}
            </h3>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200 transition-colors shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Body */}
        <div className="p-6 space-y-4">
          <div className="p-4 bg-slate-50/70 rounded-xl border border-slate-100 text-slate-800 text-xs leading-relaxed whitespace-pre-wrap">
            {notice.content}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 pt-2 text-[11px] text-slate-500 border-t border-slate-100 font-medium">
            <div className="flex items-center gap-1.5">
              <User className="w-3.5 h-3.5 text-slate-400" />
              <span>Posted by: {notice.author?.username || 'Administration'}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-slate-400" />
              <span>
                {displayDate
                  ? `Published: ${new Date(displayDate).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                      year: 'numeric',
                    })}`
                  : 'Draft Mode'}
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-slate-50 border-t border-slate-100 flex justify-end">
          <button
            onClick={onClose}
            className="btn-secondary"
          >
            Close
          </button>
        </div>

      </div>
    </div>
  );
};

export default ViewNoticeModal;
