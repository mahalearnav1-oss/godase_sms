import React from 'react';
import { UserPlus, UserCheck, BellPlus, BarChart3, Zap } from 'lucide-react';
import { Link } from 'react-router-dom';

export const QuickActions: React.FC = () => {
  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
      <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
        <div className="p-2 rounded-lg bg-teal-50 text-teal-700 border border-teal-200/80">
          <Zap className="w-4 h-4" />
        </div>
        <div>
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 font-mono">
            Administrative Shortcuts
          </h3>
          <p className="text-[11px] text-slate-500">
            Frequently accessed management modules
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {/* Manage Students */}
        <Link
          to="/admin/students"
          className="flex items-center justify-center gap-2.5 p-3.5 rounded-xl border border-slate-200 hover:border-teal-300 hover:bg-teal-50/40 text-slate-700 hover:text-teal-800 text-xs font-semibold transition-all group"
        >
          <UserPlus className="w-4 h-4 text-slate-400 group-hover:text-teal-700 transition-colors" />
          <span>Manage Students</span>
        </Link>

        {/* Manage Faculty */}
        <Link
          to="/admin/teachers"
          className="flex items-center justify-center gap-2.5 p-3.5 rounded-xl border border-slate-200 hover:border-teal-300 hover:bg-teal-50/40 text-slate-700 hover:text-teal-800 text-xs font-semibold transition-all group"
        >
          <UserCheck className="w-4 h-4 text-slate-400 group-hover:text-teal-700 transition-colors" />
          <span>Manage Faculty</span>
        </Link>

        {/* Notices */}
        <Link
          to="/admin/notices"
          className="flex items-center justify-center gap-2.5 p-3.5 rounded-xl border border-slate-200 hover:border-teal-300 hover:bg-teal-50/40 text-slate-700 hover:text-teal-800 text-xs font-semibold transition-all group"
        >
          <BellPlus className="w-4 h-4 text-slate-400 group-hover:text-teal-700 transition-colors" />
          <span>Post Notice</span>
        </Link>

        {/* Reports & Analytics */}
        <Link
          to="/admin/reports"
          className="flex items-center justify-center gap-2.5 p-3.5 rounded-xl border border-slate-200 hover:border-teal-300 hover:bg-teal-50/40 text-slate-700 hover:text-teal-800 text-xs font-semibold transition-all group"
        >
          <BarChart3 className="w-4 h-4 text-slate-400 group-hover:text-teal-700 transition-colors" />
          <span>View Reports</span>
        </Link>
      </div>
    </div>
  );
};

export default QuickActions;
