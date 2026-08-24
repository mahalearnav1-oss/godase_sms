import React, { useState, useEffect } from 'react';
import { Award, ArrowRight, Calendar } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Exam } from '../../types/exam';
import { examService } from '../../services/exam.service';
import StatusBadge from '../common/StatusBadge';

export const UpcomingExamsWidget: React.FC = () => {
  const [exams, setExams] = useState<Exam[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchUpcomingExams = async () => {
      try {
        const res = await examService.getExams({ limit: 4 });
        setExams(res.exams || []);
      } catch (err) {
        console.error('Failed to load upcoming exams for widget:', err);
      } finally {
        setIsLoading(false);
      }
    };

    fetchUpcomingExams();
  }, []);

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-teal-50 text-teal-700 border border-teal-200/80 flex items-center justify-center">
            <Award className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 font-mono">
              Examination Schedules
            </h3>
            <p className="text-[11px] text-slate-500">Upcoming term exams</p>
          </div>
        </div>

        <Link
          to="/admin/exams"
          className="text-xs font-semibold text-teal-700 hover:text-teal-800 flex items-center gap-1 transition-colors"
        >
          <span>View All</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {isLoading ? (
        <div className="py-8 text-center text-xs text-slate-400">Loading exams...</div>
      ) : exams.length === 0 ? (
        <div className="py-8 text-center text-xs text-slate-400 bg-slate-50 rounded-lg border border-dashed border-slate-200">
          No scheduled examinations found.
        </div>
      ) : (
        <div className="space-y-2.5">
          {exams.slice(0, 4).map((exam) => (
            <Link
              key={exam.id}
              to={`/admin/exams/${exam.id}`}
              className="p-3 bg-slate-50/70 hover:bg-teal-50/30 border border-slate-200/80 hover:border-teal-200 rounded-lg flex items-center justify-between transition-all group"
            >
              <div className="space-y-1 min-w-0">
                <div className="text-xs font-bold text-slate-900 group-hover:text-teal-900 truncate">
                  {exam.name}
                </div>
                <div className="text-[11px] text-slate-500 flex items-center gap-1.5 font-mono">
                  <span>{exam.class?.name || 'Class'}</span>
                  <span>&bull;</span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3 text-slate-400" />
                    {exam.start_date
                      ? new Date(exam.start_date).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                        })
                      : ''}
                  </span>
                </div>
              </div>

              <StatusBadge status={exam.status} size="sm" />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
};

export default UpcomingExamsWidget;
