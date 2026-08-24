import React, { useState, useEffect, useCallback } from 'react';
import { useAuth } from '../hooks/useAuth';
import { attendanceService } from '../services/attendance.service';
import { academicService } from '../services/academic.service';
import { examService } from '../services/exam.service';
import { markService } from '../services/mark.service';
import { timetableService } from '../services/timetable.service';
import { noticeService } from '../services/notice.service';
import { AttendanceSummary, BulkAttendanceInput } from '../types/attendance';
import { TeacherAssignment, ClassEntity, Subject } from '../types/academic';
import { Exam } from '../types/exam';
import { BulkMarkInput } from '../types/mark';
import { TimetableSlot, DayOfWeek } from '../types/timetable';
import { Notice } from '../types/notice';
import MarkAttendanceModal from '../components/admin/attendance/MarkAttendanceModal';
import BulkMarksEntryModal from '../components/admin/marks/BulkMarksEntryModal';
import WeeklyTimetableGrid from '../components/common/WeeklyTimetableGrid';
import ViewNoticeModal from '../components/admin/notices/ViewNoticeModal';
import {
  GraduationCap,
  CalendarCheck,
  CheckCircle2,
  XCircle,
  Clock,
  BarChart3,
  Layers,
  Award,
  RefreshCw,
  PenTool,
  Calendar,
  Bell,
  Eye,
  LogOut,
  AlertCircle,
} from 'lucide-react';

export const TeacherPage: React.FC = () => {
  const { user, logout } = useAuth();

  const [summary, setSummary] = useState<AttendanceSummary | null>(null);
  const [assignments, setAssignments] = useState<TeacherAssignment[]>([]);
  const [exams, setExams] = useState<Exam[]>([]);
  const [timetableSlots, setTimetableSlots] = useState<TimetableSlot[]>([]);
  const [notices, setNotices] = useState<Notice[]>([]);
  const [classes, setClasses] = useState<ClassEntity[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);

  // Modals state
  const [isMarkModalOpen, setIsMarkModalOpen] = useState<boolean>(false);
  const [selectedClassId, setSelectedClassId] = useState<number | undefined>(undefined);
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | undefined>(undefined);

  const [isMarksEntryOpen, setIsMarksEntryOpen] = useState<boolean>(false);
  const [activeExam, setActiveExam] = useState<Exam | null>(null);

  const [viewNotice, setViewNotice] = useState<Notice | null>(null);

  const currentDayOfWeek = new Intl.DateTimeFormat('en-US', { weekday: 'long' }).format(new Date()) as DayOfWeek;

  const fetchTeacherPortalData = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [sumData, assignData, examsData, noticeRes, clsRes, subRes] = await Promise.all([
        attendanceService.getSummary().catch(() => null),
        academicService.getTeacherAssignments().catch(() => []),
        examService.getExams({ limit: 50 }).catch(() => ({ exams: [] })),
        noticeService.getNotices({ status: 'published', limit: 6 }).catch(() => ({ notices: [] })),
        academicService.getClasses({ status: 'active', limit: 100 }).catch(() => ({ classes: [] })),
        academicService.getSubjects({ status: 'active', limit: 100 }).catch(() => ({ subjects: [] })),
      ]);

      setSummary(sumData);
      setAssignments(assignData);
      setExams(examsData.exams || []);
      setNotices(noticeRes.notices || []);
      setClasses(clsRes.classes || []);
      setSubjects(subRes.subjects || []);

      // Load Teacher Timetable
      if (user?.id) {
        try {
          const timetableData = await timetableService.getTimetable({ teacherId: user.id });
          setTimetableSlots(timetableData.timetable || []);
        } catch {
          const allSlots = await timetableService.getTimetable({});
          setTimetableSlots(allSlots.timetable || []);
        }
      }
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to load faculty portal data');
    } finally {
      setIsLoading(false);
    }
  }, [user]);

  useEffect(() => {
    fetchTeacherPortalData();
  }, [fetchTeacherPortalData]);

  const handleOpenMarkModal = (classId?: number, subjectId?: number) => {
    setSelectedClassId(classId);
    setSelectedSubjectId(subjectId);
    setIsMarkModalOpen(true);
  };

  const handleAttendanceSubmit = async (payload: BulkAttendanceInput) => {
    setIsSubmitting(true);
    try {
      await attendanceService.createBulkAttendance(payload);
      setIsMarkModalOpen(false);
      fetchTeacherPortalData();
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleOpenMarksEntry = (exam: Exam) => {
    setActiveExam(exam);
    setIsMarksEntryOpen(true);
  };

  const handleBulkMarksSubmit = async (payload: BulkMarkInput) => {
    setIsSubmitting(true);
    try {
      await markService.createBulkMarks(payload);
      setIsMarksEntryOpen(false);
      fetchTeacherPortalData();
    } finally {
      setIsSubmitting(false);
    }
  };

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
              <span className="text-[10px] text-teal-700 font-mono block">Faculty Instructor Dashboard</span>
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
        
        {/* Welcome Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 bg-white border border-slate-200 rounded-2xl p-6 shadow-sm">
          <div className="space-y-1">
            <h1 className="text-xl font-bold text-slate-900 tracking-tight">
              Welcome back, Professor {user?.username}
            </h1>
            <p className="text-xs text-slate-500">
              Manage classroom attendance, instructional timetables, and evaluate examination grading.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => fetchTeacherPortalData()}
              className="btn-secondary"
              title="Refresh metrics"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
              <span>Refresh</span>
            </button>
            <button
              onClick={() => handleOpenMarkModal()}
              className="btn-primary"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>Mark Attendance</span>
            </button>
          </div>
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
                <h2 className="text-sm font-bold text-slate-900">My Teaching Timetable</h2>
                <p className="text-[11px] text-slate-400">Assigned lecture sessions and classroom halls</p>
              </div>
            </div>
            <span className="text-xs font-semibold text-teal-800 bg-teal-50 border border-teal-200/80 px-2.5 py-1 rounded-full font-mono">
              Today is {currentDayOfWeek}
            </span>
          </div>

          {/* Today's Schedule Card Row */}
          <div className="space-y-2">
            <h3 className="text-xs font-bold uppercase text-slate-500 tracking-wider font-mono">
              Today's Schedule ({todaysLectures.length} {todaysLectures.length === 1 ? 'lecture' : 'lectures'})
            </h3>
            {todaysLectures.length === 0 ? (
              <div className="p-4 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-400 italic text-center">
                No lectures scheduled for today ({currentDayOfWeek}).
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
                      <div className="text-[11px] text-slate-500 font-medium">
                        Class: {slot.class?.name} (Div {slot.class?.division})
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Full Weekly Timetable Matrix */}
          <div className="space-y-2 pt-2">
            <h3 className="text-xs font-bold uppercase text-slate-500 tracking-wider font-mono">
              Complete Weekly Matrix
            </h3>
            <WeeklyTimetableGrid slots={timetableSlots} viewMode="teacher" />
          </div>
        </div>

        {/* Notices & Announcements Board */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <div className="p-1.5 bg-teal-50 text-teal-700 rounded-lg border border-teal-200/80">
              <Bell className="w-4 h-4" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-slate-900">Campus Notice Board</h2>
              <p className="text-[11px] text-slate-400">Institutional circulars, exam notifications, and faculty announcements</p>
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
                    <span>Read Full Notice</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Metric Cards */}
        {summary && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center gap-3">
              <div className="p-3 rounded-xl bg-teal-50 text-teal-700 border border-teal-200/80">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider font-mono">Attendance Rate</div>
                <div className="text-lg font-bold text-slate-900 font-mono">{summary.percentage}%</div>
                <div className="text-[10px] text-slate-400">{summary.total} Total Marked</div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center gap-3">
              <div className="p-3 rounded-xl bg-emerald-50 text-emerald-700 border border-emerald-200/80">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider font-mono">Present</div>
                <div className="text-lg font-bold text-emerald-800 font-mono">{summary.present}</div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center gap-3">
              <div className="p-3 rounded-xl bg-rose-50 text-rose-700 border border-rose-200/80">
                <XCircle className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider font-mono">Absent</div>
                <div className="text-lg font-bold text-rose-800 font-mono">{summary.absent}</div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-2xl p-4 shadow-sm flex items-center gap-3">
              <div className="p-3 rounded-xl bg-amber-50 text-amber-700 border border-amber-200/80">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider font-mono">Late</div>
                <div className="text-lg font-bold text-amber-800 font-mono">{summary.late}</div>
              </div>
            </div>
          </div>
        )}

        {/* Assigned Courses / Classes Grid */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Layers className="w-4 h-4 text-teal-700" />
            <h2 className="text-sm font-bold text-slate-900">My Assigned Courses & Classes</h2>
          </div>

          {assignments.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              No course or class assignments currently assigned to your account.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {assignments.map((assign) => (
                <div
                  key={assign.id}
                  className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-1">
                    <div className="font-bold text-slate-900 text-xs">{assign.subject_name}</div>
                    <div className="text-[11px] text-slate-500 font-mono">
                      Code: {assign.subject_code} &bull; Class: {assign.class_name}
                    </div>
                  </div>

                  <button
                    onClick={() => handleOpenMarkModal(assign.class_id, assign.subject_id)}
                    className="btn-primary w-full py-1.5 px-3 text-[11px] justify-center"
                  >
                    <CalendarCheck className="w-3.5 h-3.5" />
                    <span>Take Attendance</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Assigned Examinations & Marks Entry Section */}
        <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
            <Award className="w-4 h-4 text-teal-700" />
            <h2 className="text-sm font-bold text-slate-900">Examinations & Marks Evaluation</h2>
          </div>

          {exams.length === 0 ? (
            <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 rounded-xl border border-dashed border-slate-200">
              No examinations scheduled for your cohorts.
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
              {exams.map((ex) => (
                <div
                  key={ex.id}
                  className="p-4 bg-slate-50 border border-slate-200 rounded-xl space-y-3 flex flex-col justify-between"
                >
                  <div className="space-y-1.5">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-900 text-xs">{ex.name}</span>
                      <span
                        className={`inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                          ex.status === 'published'
                            ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                            : ex.status === 'completed'
                            ? 'bg-slate-100 text-slate-700 border-slate-300'
                            : 'bg-amber-50 text-amber-800 border-amber-200'
                        }`}
                      >
                        {ex.status.toUpperCase()}
                      </span>
                    </div>
                    <div className="text-[11px] text-slate-500 font-mono">
                      Class: {ex.class?.name} &bull; Year: {ex.academic_year}
                    </div>
                    <div className="text-[10px] text-slate-400 font-mono">
                      Schedule: {ex.start_date} &rarr; {ex.end_date}
                    </div>
                  </div>

                  <button
                    onClick={() => handleOpenMarksEntry(ex)}
                    className="btn-primary w-full py-1.5 px-3 text-[11px] justify-center"
                  >
                    <PenTool className="w-3.5 h-3.5" />
                    <span>Enter Student Marks</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>

      </main>

      {/* Attendance Modal */}
      {isMarkModalOpen && (
        <MarkAttendanceModal
          isOpen={isMarkModalOpen}
          onClose={() => setIsMarkModalOpen(false)}
          onSubmit={handleAttendanceSubmit}
          classes={classes}
          subjects={subjects}
          initialClassId={selectedClassId}
          initialSubjectId={selectedSubjectId}
          isLoading={isSubmitting}
        />
      )}

      {/* Bulk Marks Entry Modal */}
      {isMarksEntryOpen && activeExam && (
        <BulkMarksEntryModal
          isOpen={isMarksEntryOpen}
          onClose={() => setIsMarksEntryOpen(false)}
          onSubmit={handleBulkMarksSubmit}
          exam={activeExam}
          isLoading={isSubmitting}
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

export default TeacherPage;
