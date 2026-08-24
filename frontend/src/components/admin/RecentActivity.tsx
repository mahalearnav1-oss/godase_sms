import React from 'react';
import { Activity, CheckCircle2, UserPlus, Award, FileText } from 'lucide-react';

export const RecentActivity: React.FC = () => {
  const activities = [
    {
      id: 1,
      type: 'enrollment',
      icon: UserPlus,
      title: 'Class Enrollment Batch Finalized',
      description: 'Computer Science & Engineering Sem 5 students enrolled',
      time: '15 mins ago',
      color: 'text-teal-700 bg-teal-50 border-teal-200/80',
    },
    {
      id: 2,
      type: 'exam',
      icon: Award,
      title: 'Midterm Examination Schedule Published',
      description: 'Term exam timetable published for all academic divisions',
      time: '1 hour ago',
      color: 'text-slate-700 bg-slate-100 border-slate-200',
    },
    {
      id: 3,
      type: 'notice',
      icon: FileText,
      title: 'Campus Notice Released',
      description: 'Institutional circular broadcast to students and faculty',
      time: '3 hours ago',
      color: 'text-cyan-700 bg-cyan-50 border-cyan-200/80',
    },
    {
      id: 4,
      type: 'system',
      icon: CheckCircle2,
      title: 'Database Schema Synchronized',
      description: 'System operations verified with 0 schema conflicts',
      time: 'Today',
      color: 'text-emerald-700 bg-emerald-50 border-emerald-200/80',
    },
  ];

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm flex flex-col justify-between space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 border border-teal-200/80 flex items-center justify-center">
            <Activity className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 font-mono">
              Audit & Activity Stream
            </h3>
            <p className="text-[11px] text-slate-500">
              Institutional records log
            </p>
          </div>
        </div>
      </div>

      <div className="space-y-3">
        {activities.map((item) => {
          const Icon = item.icon;
          return (
            <div
              key={item.id}
              className="flex items-start gap-3 p-2.5 rounded-lg bg-slate-50/70 hover:bg-slate-50 border border-slate-100 transition-colors"
            >
              <div
                className={`w-7 h-7 rounded-md flex items-center justify-center shrink-0 border ${item.color}`}
              >
                <Icon className="w-3.5 h-3.5" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between gap-1">
                  <span className="text-xs font-bold text-slate-900 truncate">
                    {item.title}
                  </span>
                  <span className="text-[10px] text-slate-400 font-mono shrink-0">
                    {item.time}
                  </span>
                </div>
                <p className="text-[11px] text-slate-500 truncate">
                  {item.description}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default RecentActivity;
