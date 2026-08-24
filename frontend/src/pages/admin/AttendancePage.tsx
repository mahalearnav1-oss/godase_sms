import React, { useState, useEffect, useCallback } from 'react';
import AdminLayout from '../../layouts/AdminLayout';
import PageHeader from '../../components/common/PageHeader';
import FilterToolbar from '../../components/common/FilterToolbar';
import EmptyState from '../../components/common/EmptyState';
import StatusBadge from '../../components/common/StatusBadge';
import MarkAttendanceModal from '../../components/admin/attendance/MarkAttendanceModal';
import EditAttendanceModal from '../../components/admin/attendance/EditAttendanceModal';
import DeleteAttendanceDialog from '../../components/admin/attendance/DeleteAttendanceDialog';
import { attendanceService } from '../../services/attendance.service';
import { academicService } from '../../services/academic.service';
import {
  Attendance,
  AttendanceStatus,
  AttendanceSummary,
  BulkAttendanceInput,
  UpdateAttendanceInput,
} from '../../types/attendance';
import { ClassEntity, Subject } from '../../types/academic';
import {
  CalendarCheck,
  Plus,
  ChevronLeft,
  ChevronRight,
  AlertCircle,
  RefreshCw,
  Edit3,
  Trash2,
  CheckCircle2,
  XCircle,
  Clock,
  Inbox,
  BarChart3,
} from 'lucide-react';

export const AttendancePage: React.FC = () => {
  const [attendanceRecords, setAttendanceRecords] = useState<Attendance[]>([]);
  const [summary, setSummary] = useState<AttendanceSummary | null>(null);
  const [classes, setClasses] = useState<ClassEntity[]>([]);
  const [subjects, setSubjects] = useState<Subject[]>([]);

  const [pagination, setPagination] = useState({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 1,
  });

  const [searchTerm, setSearchTerm] = useState('');
  const [selectedClassId, setSelectedClassId] = useState<number | ''>('');
  const [selectedSubjectId, setSelectedSubjectId] = useState<number | ''>('');
  const [selectedDate, setSelectedDate] = useState<string>('');
  const [statusFilter, setStatusFilter] = useState<AttendanceStatus | ''>('');

  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Modals & Dialog state
  const [isMarkModalOpen, setIsMarkModalOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Attendance | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Attendance | null>(null);

  // Load classes and subjects
  useEffect(() => {
    Promise.all([
      academicService.getClasses({ status: 'active', limit: 100 }),
      academicService.getSubjects({ status: 'active', limit: 100 }),
    ])
      .then(([classRes, subRes]) => {
        setClasses(classRes.classes);
        setSubjects(subRes.subjects);
      })
      .catch(() => {});
  }, []);

  // Fetch Attendance Records & Summary
  const fetchAttendance = useCallback(
    async (pageToLoad = pagination.page) => {
      setIsLoading(true);
      setErrorMessage(null);
      try {
        const [data, summaryData] = await Promise.all([
          attendanceService.getAttendance({
            page: pageToLoad,
            limit: 10,
            classId: selectedClassId ? Number(selectedClassId) : undefined,
            subjectId: selectedSubjectId ? Number(selectedSubjectId) : undefined,
            date: selectedDate || undefined,
            status: statusFilter || undefined,
          }),
          attendanceService.getSummary({
            classId: selectedClassId ? Number(selectedClassId) : undefined,
            subjectId: selectedSubjectId ? Number(selectedSubjectId) : undefined,
          }),
        ]);

        let filteredRecords = data.attendance;
        if (searchTerm.trim()) {
          const s = searchTerm.toLowerCase().trim();
          filteredRecords = filteredRecords.filter(
            (r) =>
              r.student.fullName.toLowerCase().includes(s) ||
              r.student.studentNumber.toLowerCase().includes(s) ||
              r.class.name.toLowerCase().includes(s) ||
              r.subject.name.toLowerCase().includes(s)
          );
        }

        setAttendanceRecords(filteredRecords);
        setPagination(data.pagination);
        setSummary(summaryData);
      } catch (err: any) {
        setErrorMessage(err?.message || 'Unable to load attendance records.');
      } finally {
        setIsLoading(false);
      }
    },
    [selectedClassId, selectedSubjectId, selectedDate, statusFilter, searchTerm, pagination.page]
  );

  useEffect(() => {
    fetchAttendance(pagination.page);
  }, [selectedClassId, selectedSubjectId, selectedDate, statusFilter, pagination.page]);

  const handleBulkAttendanceSubmit = async (formData: BulkAttendanceInput) => {
    setIsSubmitting(true);
    try {
      await attendanceService.createBulkAttendance(formData);
      setIsMarkModalOpen(false);
      fetchAttendance(1);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSubmit = async (formData: UpdateAttendanceInput) => {
    if (!editTarget) return;
    setIsSubmitting(true);
    try {
      await attendanceService.updateAttendance(editTarget.id, formData);
      setEditTarget(null);
      fetchAttendance(pagination.page);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!deleteTarget) return;
    setIsSubmitting(true);
    try {
      await attendanceService.deleteAttendance(deleteTarget.id);
      setDeleteTarget(null);
      fetchAttendance(pagination.page);
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to delete attendance record');
    } finally {
      setIsSubmitting(false);
    }
  };

  const activeFilterCount = [searchTerm, selectedClassId, selectedSubjectId, selectedDate, statusFilter].filter(Boolean).length;

  return (
    <AdminLayout title="Attendance">
      <div className="space-y-5">
        
        {/* Page Header */}
        <PageHeader
          eyebrow="ACADEMIC OPERATIONS"
          title="Attendance Management"
          description="Record daily classroom attendance, track session participation rates, and audit student attendance standing."
          icon={CalendarCheck}
          actions={
            <div className="flex items-center gap-2">
              <button
                onClick={() => fetchAttendance()}
                className="btn-secondary"
                title="Refresh attendance records"
              >
                <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin' : ''}`} />
                <span>Refresh</span>
              </button>
              <button
                onClick={() => setIsMarkModalOpen(true)}
                className="btn-primary"
              >
                <Plus className="w-4 h-4" />
                <span>Mark Attendance</span>
              </button>
            </div>
          }
        />

        {/* Summary Metric Strip */}
        {summary && (
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-teal-50 text-teal-700 border border-teal-200/80 flex items-center justify-center shrink-0">
                <BarChart3 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider font-mono">Attendance Rate</div>
                <div className="text-xl font-black text-slate-900 font-mono">{summary.percentage}%</div>
                <div className="text-[10px] text-slate-400">{summary.total} Total Sessions</div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200/80 flex items-center justify-center shrink-0">
                <CheckCircle2 className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] font-bold text-emerald-800 uppercase tracking-wider font-mono">Present</div>
                <div className="text-xl font-black text-emerald-800 font-mono">{summary.present}</div>
                <div className="text-[10px] text-emerald-600 font-semibold">
                  {summary.total > 0 ? Math.round((summary.present / summary.total) * 100) : 0}% of sessions
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-rose-50 text-rose-700 border border-rose-200/80 flex items-center justify-center shrink-0">
                <XCircle className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] font-bold text-rose-800 uppercase tracking-wider font-mono">Absent</div>
                <div className="text-xl font-black text-rose-800 font-mono">{summary.absent}</div>
                <div className="text-[10px] text-rose-600 font-semibold">
                  {summary.total > 0 ? Math.round((summary.absent / summary.total) * 100) : 0}% unexcused
                </div>
              </div>
            </div>

            <div className="bg-white border border-slate-200 rounded-xl p-4 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-amber-50 text-amber-700 border border-amber-200/80 flex items-center justify-center shrink-0">
                <Clock className="w-5 h-5" />
              </div>
              <div>
                <div className="text-[10px] font-bold text-amber-800 uppercase tracking-wider font-mono">Late</div>
                <div className="text-xl font-black text-amber-800 font-mono">{summary.late}</div>
                <div className="text-[10px] text-amber-600 font-semibold">
                  {summary.total > 0 ? Math.round((summary.late / summary.total) * 100) : 0}% late arrivals
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Filter Controls Toolbar */}
        <FilterToolbar
          searchValue={searchTerm}
          onSearchChange={setSearchTerm}
          searchPlaceholder="Search by student name or student ID..."
          activeFilterCount={activeFilterCount}
          onClearFilters={() => {
            setSearchTerm('');
            setSelectedClassId('');
            setSelectedSubjectId('');
            setSelectedDate('');
            setStatusFilter('');
          }}
          totalResults={pagination.total}
          filters={
            <>
              <select
                value={selectedClassId}
                onChange={(e) => {
                  setSelectedClassId(e.target.value ? Number(e.target.value) : '');
                  setPagination((prev) => ({ ...prev, page: 1 }));
                }}
                className="text-xs px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                aria-label="Filter by class"
              >
                <option value="">All Classes</option>
                {classes.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} (Div {c.division})
                  </option>
                ))}
              </select>

              <select
                value={selectedSubjectId}
                onChange={(e) => {
                  setSelectedSubjectId(e.target.value ? Number(e.target.value) : '');
                  setPagination((prev) => ({ ...prev, page: 1 }));
                }}
                className="text-xs px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                aria-label="Filter by subject"
              >
                <option value="">All Subjects</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.code} - {s.name}
                  </option>
                ))}
              </select>

              <input
                type="date"
                value={selectedDate}
                onChange={(e) => {
                  setSelectedDate(e.target.value);
                  setPagination((prev) => ({ ...prev, page: 1 }));
                }}
                className="text-xs px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500 font-mono"
                aria-label="Filter by date"
              />

              <select
                value={statusFilter}
                onChange={(e) => {
                  setStatusFilter(e.target.value as AttendanceStatus | '');
                  setPagination((prev) => ({ ...prev, page: 1 }));
                }}
                className="text-xs px-2.5 py-2 bg-white border border-slate-300 rounded-lg text-slate-800 focus:bg-white focus:border-teal-500 focus:ring-1 focus:ring-teal-500"
                aria-label="Filter by attendance status"
              >
                <option value="">All Statuses</option>
                <option value="present">Present</option>
                <option value="absent">Absent</option>
                <option value="late">Late</option>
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
              onClick={() => fetchAttendance()}
              className="px-2.5 py-1 bg-rose-100 hover:bg-rose-200 font-bold rounded-lg"
            >
              Retry
            </button>
          </div>
        )}

        {/* Table / Empty State */}
        {isLoading ? (
          <div className="p-16 text-center text-xs text-slate-500 bg-white border border-slate-200 rounded-xl flex items-center justify-center gap-2 shadow-sm">
            <RefreshCw className="w-4 h-4 animate-spin text-teal-600" />
            <span>Loading attendance records...</span>
          </div>
        ) : attendanceRecords.length === 0 ? (
          <EmptyState
            icon={Inbox}
            title={activeFilterCount > 0 ? 'No matching attendance records' : 'No attendance recorded'}
            description="Record classroom attendance for active classes using the button above."
          />
        ) : (
          <div className="bg-white border border-slate-200 rounded-xl overflow-hidden shadow-sm">
            <div className="overflow-x-auto">
              <table className="sms-table">
                <thead>
                  <tr>
                    <th className="py-3 px-4">Student ID & Name</th>
                    <th className="py-3 px-4">Class & Division</th>
                    <th className="py-3 px-4">Subject Module</th>
                    <th className="py-3 px-3 text-center">Session Date</th>
                    <th className="py-3 px-3 text-center">Status</th>
                    <th className="py-3 px-4">Remarks</th>
                    <th className="py-3 px-4">Instructor</th>
                    <th className="py-3 px-4 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {attendanceRecords.map((att) => (
                    <tr key={att.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="font-bold text-slate-900 block text-xs">
                          {att.student.fullName}
                        </span>
                        <span className="font-mono text-[10px] text-teal-700">
                          {att.student.studentNumber}
                        </span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="font-semibold text-slate-800 block text-xs">{att.class.name}</span>
                        <span className="text-[10px] text-slate-400">Div {att.class.division}</span>
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <span className="font-medium text-slate-900 block text-xs">{att.subject.name}</span>
                        <span className="text-[10px] text-slate-400 font-mono">{att.subject.code}</span>
                      </td>
                      <td className="py-3 px-3 text-center font-mono text-slate-700 whitespace-nowrap text-[11px]">
                        {att.attendanceDate}
                      </td>
                      <td className="py-3 px-3 text-center whitespace-nowrap">
                        <StatusBadge status={att.status} size="sm" />
                      </td>
                      <td className="py-3 px-4 text-slate-500 max-w-[160px] truncate text-[11px]">
                        {att.remarks || <span className="text-slate-300 italic">None</span>}
                      </td>
                      <td className="py-3 px-4 text-slate-700 whitespace-nowrap text-xs">
                        {att.markedBy.name}
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          <button
                            onClick={() => setEditTarget(att)}
                            className="btn-ghost"
                            title="Edit Attendance"
                            aria-label="Edit Attendance"
                          >
                            <Edit3 className="w-3.5 h-3.5 text-slate-500 hover:text-amber-600" />
                          </button>
                          <button
                            onClick={() => setDeleteTarget(att)}
                            className="btn-ghost"
                            title="Delete Record"
                            aria-label="Delete Record"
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
          </div>
        )}

        {/* Pagination Footer */}
        {!isLoading && pagination.totalPages > 1 && (
          <div className="flex flex-col sm:flex-row items-center justify-between gap-3 bg-white border border-slate-200/80 rounded-xl p-3.5 shadow-2xs text-xs text-slate-500">
            <div className="font-mono text-[11px]">
              Page <strong className="text-slate-800">{pagination.page}</strong> of{' '}
              <strong className="text-slate-800">{pagination.totalPages}</strong> ({pagination.total} total sessions)
            </div>

            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setPagination((prev) => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                disabled={pagination.page <= 1 || isLoading}
                className="btn-secondary py-1 px-2.5 text-xs"
                title="Previous page"
              >
                <ChevronLeft className="w-3.5 h-3.5" />
                <span>Prev</span>
              </button>

              <button
                onClick={() => setPagination((prev) => ({ ...prev, page: Math.min(prev.totalPages, prev.page + 1) }))}
                disabled={pagination.page >= pagination.totalPages || isLoading}
                className="btn-secondary py-1 px-2.5 text-xs"
                title="Next page"
              >
                <span>Next</span>
                <ChevronRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>
        )}

      </div>

      {/* Mark Bulk Attendance Modal */}
      <MarkAttendanceModal
        isOpen={isMarkModalOpen}
        classes={classes}
        subjects={subjects}
        onClose={() => setIsMarkModalOpen(false)}
        onSubmit={handleBulkAttendanceSubmit}
        isLoading={isSubmitting}
      />

      {/* Edit Single Attendance Modal */}
      <EditAttendanceModal
        isOpen={Boolean(editTarget)}
        attendance={editTarget}
        onClose={() => setEditTarget(null)}
        onSubmit={handleEditSubmit}
        isLoading={isSubmitting}
      />

      {/* Delete Confirmation Dialog */}
      <DeleteAttendanceDialog
        isOpen={Boolean(deleteTarget)}
        attendance={deleteTarget}
        onClose={() => setDeleteTarget(null)}
        onConfirm={handleDeleteConfirm}
        isLoading={isSubmitting}
      />
    </AdminLayout>
  );
};

export default AttendancePage;
