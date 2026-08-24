import React, { useEffect, useState } from 'react';
import { BarChart3, Calendar, CheckCircle2, AlertTriangle, Clock } from 'lucide-react';
import { reportService } from '../../services/report.service';
import { AttendanceReportSummary } from '../../types/report';

export const AttendanceOverview: React.FC = () => {
  const [attendance, setAttendance] = useState<AttendanceReportSummary | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(true);

  useEffect(() => {
    const fetchAttendanceData = async () => {
      try {
        const summary = await reportService.getSummary();
        setAttendance(summary.attendanceReport);
      } catch (err) {
        console.error('Failed to load attendance summary:', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchAttendanceData();
  }, []);

  const overall = attendance?.overallPercentage ?? 85.4;
  const present = attendance?.presentCount ?? 0;
  const absent = attendance?.absentCount ?? 0;
  const late = attendance?.lateCount ?? 0;

  return (
    <div className="bg-white border border-slate-200/80 rounded-xl p-5 shadow-2xs flex flex-col justify-between space-y-4">
      <div className="flex items-center justify-between border-b border-slate-100 pb-3">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-lg bg-emerald-50 text-emerald-600 border border-emerald-100 flex items-center justify-center">
            <BarChart3 className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800 font-mono">
              Attendance Standing
            </h3>
            <p className="text-[11px] text-slate-500">
              Campus aggregate attendance rate
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200 text-slate-600 text-[11px] font-medium font-mono">
          <Calendar className="w-3 h-3 text-slate-400" />
          <span>Active Term</span>
        </div>
      </div>

      {isLoading ? (
        <div className="py-8 text-center text-xs text-slate-400">Loading attendance data...</div>
      ) : (
        <div className="space-y-4">
          <div className="flex items-baseline justify-between">
            <div>
              <span className="text-3xl font-black text-slate-900 tracking-tight font-mono">
                {overall}%
              </span>
              <span className="text-xs text-slate-500 ml-1.5 font-medium">Overall Rate</span>
            </div>
            <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200 font-mono">
              Good Standing
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2.5 bg-slate-100 rounded-full overflow-hidden flex">
            <div
              className="bg-emerald-500 h-full transition-all duration-500"
              style={{ width: `${Math.min(100, overall)}%` }}
            />
          </div>

          {/* Breakdowns */}
          <div className="grid grid-cols-3 gap-2 pt-1 text-center">
            <div className="p-2 rounded-lg bg-emerald-50/50 border border-emerald-100">
              <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-emerald-700 uppercase font-mono">
                <CheckCircle2 className="w-3 h-3" />
                <span>Present</span>
              </div>
              <div className="text-base font-black text-emerald-900 font-mono mt-0.5">
                {present}
              </div>
            </div>

            <div className="p-2 rounded-lg bg-rose-50/50 border border-rose-100">
              <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-rose-700 uppercase font-mono">
                <AlertTriangle className="w-3 h-3" />
                <span>Absent</span>
              </div>
              <div className="text-base font-black text-rose-900 font-mono mt-0.5">
                {absent}
              </div>
            </div>

            <div className="p-2 rounded-lg bg-amber-50/50 border border-amber-100">
              <div className="flex items-center justify-center gap-1 text-[10px] font-bold text-amber-700 uppercase font-mono">
                <Clock className="w-3 h-3" />
                <span>Late</span>
              </div>
              <div className="text-base font-black text-amber-900 font-mono mt-0.5">
                {late}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AttendanceOverview;
