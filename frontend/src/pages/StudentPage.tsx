import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { attendanceService } from '../services/attendance.service';
import { resultService } from '../services/result.service';
import { timetableService } from '../services/timetable.service';
import { noticeService } from '../services/notice.service';
import { Attendance, AttendanceSummary } from '../types/attendance';
import { StudentExamResult } from '../types/result';
import { TimetableSlot, DayOfWeek } from '../types/timetable';
import { Notice } from '../types/notice';
import StudentResultModal from '../components/admin/results/StudentResultModal';
import WeeklyTimetableGrid from '../components/common/WeeklyTimetableGrid';
import ViewNoticeModal from '../components/admin/notices/ViewNoticeModal';
import {
  GraduationCap,
  CalendarCheck,
  CheckCircle2,
  XCircle,
  Clock,
  BarChart3,
  Award,
  FileText,
  Calendar,
  User,
  Bell,
  Eye,
  LogOut,
  RefreshCw,
  AlertCircle,
} from 'lucide-react';

export const StudentPage: React.FC = () => {
  const { user, logout } = useAuth();

  const [summary, setSummary] = useState<AttendanceSummary | null>(null);
  const [history, setHistory] = useState<Attendance[]>([]);
  const [examResults, setExamResults] = useState<StudentExamResult[]>([]);
  const [timetableSlots, setTimetableSlots] = useState<TimetableSlot[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);

  const [selectedResultModal, setSelectedResultModal] = useState<StudentExamResult | null>(null);
  const [viewNotice, setViewNotice] = useState<Notice | null>(null);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const currentDayOfWeek = new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(new Date()) as DayOfWeek;

  const fetchStudentPortalData = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const studentId = user?.id || 0;
      const [sumData, histRes, resultsData, noticeRes, timetableRes] = await Promise.all([
        attendanceService.getSummary().catch(() => null),
        attendanceService.getAttendance({ limit: 20 }).catch(() => ({ attendance: [] })),
        resultService.getStudentResults(studentId).catch(() => ({ results: [] as StudentExamResult[], result: undefined })),
        noticeService.getNotices({ status: 'published', limit: 6 }).catch(() => ({ notices: [] })),
        timetableService.getTimetable({}).catch(() => ({ timetable: [] })),
      ]);

      setSummary(sumData);
      setHistory(histRes.attendance || []);
      setExamResults(resultsData.results || (resultsData.result ? [resultsData.result] : []));
      setNotices(noticeRes.notices || []);
      setTimetableSlots(timetableRes.timetable || []);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to load student portal metrics');
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchStudentPortalData();
  }, [fetchStudentPortalData]);

  const todaysLectures = timetableSlots.filter((slot) => slot.day_of_week === currentDayOfWeek);

  return (
    <div className="min-h-screen bg-[#F5F7FA] text-slate-800 flex flex-col">
      {/* Top Navbar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30 shadow-xs">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-[#0B1324] text-teal-400 border border-[#111C32]">
              <GraduationCap className="w-5 h-5" />
            </div>
            <div>
              <span className="font-bold text-slate-900 text-sm sm:text-base">Apex Academic Portal</span>
              <span className="text-[10px] text-teal-700 font-mono block">Student Dossier & Schedule</span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden sm:flex flex-col text-right">
              <span className="text-xs font-bold text-slate-900">{user?.username}</span>
              <span className="text-[10px] text-slate-500 font-mono">{user?.email}</span>
            </div>
            <button
              onClick={logout}
              className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors border border-slate-200"
              title="Sign Out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Container */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6 flex-1 w-full">
        
        {/* Welcome Header */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="space-y-1">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">Student Portal</h1>
            <p className="text-xs text-slate-500">
              Welcome, <strong className="text-slate-800">{user?.username}</strong> &bull; Class schedule, attendance standing, announcements, and examination results
            </p>
          </div>

          <button
            onClick={() => fetchStudentPortalData()}
            className="btn-secondary"
            title="Refresh portal"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {errorMessage && (
          <div className="p-3.5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{errorMessage}</span>
          </div>
        )}

        {/* Timetable Section */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
          <div className="flex items-center justify-between border-b border-slate-100 pb-3">
            <div className="flex items-center gap-2">
              <div className="p-1.5 bg-teal-50 text-teal-700 rounded-lg border border-teal-200/80">
                <Calendar className="w-4 h-4" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900">My Class Timetable</h2>
                <p className="text-[11px] text-slate-400">Enrolled lecture schedule and room locations</p>
              </div>
            </div>
            <span className="text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200/80 px-2.5 py-1 rounded-full font-mono">
              Today is {currentDayOfWeek}
            </span>
          </div>

          {/* Today's Lectures */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase text-slate-500 tracking-wider font-mono">
              Today's Lectures ({todaysLectures.length} {todaysLectures.length === 1 ? 'class' : 'classes'})
            </h3>
            {todaysLectures.length === 0 ? (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-400 italic text-center">
                No lectures scheduled for today ({currentDayOfWeek}). Enjoy your study break!
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {todaysLectures.map((slot) => (
                  <div
                    key={slot.id}
                    className="p-3.5 bg-teal-50/40 border border-teal-200/80 rounded-xl space-y-2 relative border-l-4 border-l-teal-600"
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-xs font-bold text-teal-800 flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" />
                        {slot.start_time} - {slot.end_time}
                      </span>
                      <span className="text-[10px] font-bold bg-white text-slate-800 px-2 py-0.5 rounded border border-slate-200">
                        {slot.room}
                      </span>
                    </div>
                    <div>
                      <div className="font-bold text-slate-900 text-xs">{slot.subject?.name}</div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-1 mt-0.5">
                        <User className="w-3 h-3 text-slate-400" />
                        <span>Faculty: {slot.teacher?.fullName}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Full Weekly Schedule Grid */}
          <div className="space-y-2 pt-2">
            <h3 className="text-xs font-bold uppercase text-slate-500 tracking-wider font-mono">
              Weekly Class Schedule
            </h3>
            <WeeklyTimetableGrid slots={timetableSlots} viewMode="student" />
          </div>
        </div>

        {/* Announcements / Notice Board Section */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <div className="p-1.5 bg-teal-50 text-teal-700 rounded-lg border border-teal-200/80">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Latest Campus Notices</h2>
              <p className="text-[11px] text-slate-400">Institutional circulars and student alerts</p>
            </div>
          </div>

          {notices.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              No campus announcements posted at this time.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {notices.map((n) => (
                <div
                  key={n.id}
                  className="p-4 bg-slate-50/80 hover:bg-slate-50 border border-slate-200 rounded-xl space-y-3 flex flex-col justify-between transition-all"
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-md uppercase border ${
                          n.priority === 'urgent'
                            ? 'bg-rose-50 text-rose-800 border-rose-200'
                            : n.priority === 'important'
                            ? 'bg-amber-50 text-amber-800 border-amber-200'
                            : 'bg-slate-100 text-slate-700 border-slate-300'
                        }`}
                      >
                        {n.priority}
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">
                        {n.published_at
                          ? new Date(n.published_at).toLocaleDateString('en-US', {
                              month: 'short',
                              day: 'numeric',
                            })
                          : ''}
                      </span>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-slate-900 leading-snug line-clamp-1">
                        {n.title}
                      </h4>
                      <p className="text-[11px] text-slate-500 line-clamp-2 mt-1">
                        {n.content}
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => setViewNotice(n)}
                    className="btn-secondary w-full py-1 px-2.5 text-[11px] justify-center"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Notice</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Academic Results Section */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Award className="w-4 h-4 text-teal-700" />
            <h2 className="text-sm font-bold text-slate-900">Academic Examination Results</h2>
          </div>

          {examResults.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              No published examination results found for your cohort yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {examResults.map((res) => {
                const isPass = res.summary.status === 'PASS';
                return (
                  <div
                    key={res.exam.id}
                    className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3 flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-start justify-between gap-2">
                        <div className="font-bold text-slate-900 text-xs leading-tight">
                          {res.exam.name}
                        </div>
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
                            isPass
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-rose-50 text-rose-800 border-rose-200'
                          }`}
                        >
                          {res.summary.status}
                        </span>
                      </div>

                      <div className="text-[11px] text-slate-500 font-mono">
                        Year: {res.exam.academicYear} &bull; {res.exam.class.name} (Div {res.exam.class.division})
                      </div>

                      <div className="flex items-center justify-between p-2.5 bg-white border border-slate-200 rounded-lg">
                        <div>
                          <span className="text-[10px] uppercase text-slate-400 font-semibold block font-mono">Total Score</span>
                          <span className="font-mono text-xs font-bold text-slate-800">
                            {res.summary.totalMarks} / {res.summary.maxMarks}
                          </span>
                        </div>
                        <div className="text-right">
                          <span className="text-[10px] uppercase text-slate-400 font-semibold block font-mono">Percentage & Grade</span>
                          <span className="font-mono text-xs font-bold text-teal-700">
                            {res.summary.percentage}% &bull; {res.summary.grade}
                          </span>
                        </div>
                      </div>
                    </div>

                    <button
                      onClick={() => setSelectedResultModal(res)}
                      className="btn-primary w-full py-1.5 px-3 text-[11px] justify-center"
                    >
                      <FileText className="w-3.5 h-3.5" />
                      <span>View Grade Card</span>
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Attendance Summary Metric Cards */}
        {summary && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center gap-3">
              <div className="p-3 rounded-xl bg-teal-50 text-teal-700 border border-teal-200/80">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider font-mono">Overall Standing</div>
                <div className="text-xl font-bold text-slate-900 font-mono">{summary.percentage}%</div>
                <div className="text-[10px] text-slate-400">{summary.total} Recorded Lectures</div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center gap-3">
              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider font-mono">Attended</div>
                <div className="text-xl font-bold text-emerald-800 font-mono">{summary.present}</div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center gap-3">
              <div className="p-3 rounded-xl bg-rose-50 text-rose-700 border border-rose-200/80">
                <XCircle className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider font-mono">Missed</div>
                <div className="text-xl font-bold text-rose-800 font-mono">{summary.absent}</div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center gap-3">
              <div className="p-3 rounded-xl bg-amber-50 text-amber-700 border border-amber-200/80">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider font-mono">Tardy / Late</div>
                <div className="text-xl font-bold text-amber-800 font-mono">{summary.late}</div>
              </div>
            </div>
          </div>
        )}

        {/* Detailed Attendance History Table */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <CalendarCheck className="w-4 h-4 text-teal-700" />
            <h2 className="text-sm font-bold text-slate-900">Recent Attendance Records</h2>
          </div>

          {history.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              No recent classroom attendance logs recorded.
            </div>
          ) : (
            <div className="overflow-x-auto border border-slate-200 rounded-xl">
              <table className="sms-table">
                <thead>
                  <tr>
                    <th className="py-2.5 px-4">Subject Module</th>
                    <th className="py-2.5 px-4 text-center">Date</th>
                    <th className="py-2.5 px-4 text-center">Status</th>
                    <th className="py-2.5 px-4">Instructor</th>
                    <th className="py-2.5 px-4">Remarks</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100 text-xs">
                  {history.slice(0, 10).map((record) => (
                    <tr key={record.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 font-semibold text-slate-800">
                        {record.subject?.name || `Subject #${record.subject?.id}`}
                      </td>
                      <td className="py-3 px-4 text-center font-mono text-slate-500">
                        {record.attendanceDate}
                      </td>
                      <td className="py-3 px-4 text-center">
                        <span
                          className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-bold border ${
                            record.status === 'present'
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : record.status === 'late'
                              ? 'bg-amber-50 text-amber-800 border-amber-200'
                              : 'bg-rose-50 text-rose-800 border-rose-200'
                          }`}
                        >
                          {record.status.toUpperCase()}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-600">
                        {record.markedBy?.name || 'Academic Faculty'}
                      </td>
                      <td className="py-3 px-4 text-slate-500 italic">
                        {record.remarks || '—'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

      </main>

      {/* Grade Card Modal */}
      {selectedResultModal && (
        <StudentResultModal
          isOpen={Boolean(selectedResultModal)}
          onClose={() => setSelectedResultModal(null)}
          result={selectedResultModal}
        />
      )}

      {/* Read Notice Modal */}
      {viewNotice && (
        <ViewNoticeModal
          isOpen={Boolean(viewNotice)}
          onClose={() => setViewNotice(null)}
          notice={viewNotice}
        />
      )}
    </div>
  );
};

export default StudentPage;
