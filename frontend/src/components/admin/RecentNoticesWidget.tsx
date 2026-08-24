import React, { useState, useEffect } from 'react';
import { Bell, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Notice } from '../../types/notice';
import { noticeService } from '../../services/notice.service';
import StatusBadge from '../common/StatusBadge';

export const RecentNoticesWidget: React.FC = () => {
  const [notices, setNotices] = useState<Notice[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const loadNotices = async () => {
      try {
        const res = await noticeService.getNotices({ status: 'published', limit: 4 });
        setNotices(res.notices || []);
      } catch (err) {
        console.error('Failed to load recent notices widget:', err);
      } finally {
        setIsLoading(false);
      }
    };
    loadNotices();
  }, []);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 border border-teal-200/80 flex items-center justify-center">
            <Bell className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 font-mono">
              Notice Board Highlights
            </h3>
            <p className="text-[11px] text-slate-500">Live announcements</p>
          </div>
        </div>
        <Link
          to="/admin/notices"
          className="text-xs text-teal-700 hover:text-teal-800 font-semibold flex items-center gap-1 transition-colors"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="space-y-2.5">
        {isLoading ? (
          <div className="py-8 text-center text-xs text-slate-400">Loading notices...</div>
        ) : notices.length === 0 ? (
          <div className="py-8 text-center text-xs text-slate-400 bg-slate-50 rounded-lg border border-dashed border-slate-200">
            No published notices available.
          </div>
        ) : (
          notices.map((n) => (
            <Link
              key={n.id}
              to="/admin/notices"
              className="p-3 bg-slate-50/70 hover:bg-teal-50/30 border border-slate-200/80 hover:border-teal-200 rounded-lg transition-all flex items-start justify-between gap-3 block group"
            >
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-2">
                  <StatusBadge status={n.priority} size="sm" />
                  <span className="text-[10px] text-slate-400 capitalize font-medium">
                    &bull; {n.target_audience || n.audience}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-slate-900 group-hover:text-teal-900 leading-snug truncate">
                  {n.title}
                </h4>
                <p className="text-[11px] text-slate-500 line-clamp-1">
                  {n.content}
                </p>
              </div>
              <div className="text-[10px] text-slate-400 whitespace-nowrap font-mono pt-0.5 shrink-0">
                {n.publish_date || n.published_at
                  ? new Date(n.publish_date || n.published_at!).toLocaleDateString('en-US', {
                      month: 'short',
                      day: 'numeric',
                    })
                  : ''}
              </div>
            </Link>
          ))
        )}
      </div>
    </div>
  );
};

export default RecentNoticesWidget;
