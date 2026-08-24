import React, { useState, useEffect } from 'react';
import {
  X,
  Loader2,
  AlertCircle,
  CalendarCheck,
  CheckCircle2,
  XCircle,
  Clock,
  Info,
  Users,
} from 'lucide-react';
import { BulkAttendanceInput, AttendanceStatus } from '../../../types/attendance';
import { ClassEntity, Subject, TeacherAssignment } from '../../../types/academic';
import { enrollmentService } from '../../../services/enrollment.service';
import { attendanceService } from '../../../services/attendance.service';
import { academicService } from '../../../services/academic.service';

interface MarkAttendanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: BulkAttendanceInput) => Promise<void>;
  classes: ClassEntity[];
  subjects: Subject[];
  isLoading: boolean;
  initialClassId?: number;
  initialSubjectId?: number;
}

interface StudentAttendanceRow {
  studentId: number;
  studentNumber: string;
  fullName: string;
  status: AttendanceStatus;
  remarks: string;
}

export const MarkAttendanceModal: React.FC<MarkAttendanceModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  classes,
  subjects,
  isLoading,
  initialClassId,
  initialSubjectId,
}) => {
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [selectedSubjectId, setSelectedSubjectId] = useState<string>('');
  const [attendanceDate, setAttendanceDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );

  const [studentRows, setStudentRows] = useState<StudentAttendanceRow[]>([]);
  const [isFetchingStudents, setIsFetchingStudents] = useState<boolean>(false);
  const [isExistingRecordMode, setIsExistingRecordMode] = useState<boolean>(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Available subjects for selected class based on teacher assignments
  const [assignedSubjectIds, setAssignedSubjectIds] = useState<number[]>([]);

  // Initialize form
  useEffect(() => {
    if (initialClassId) {
      setSelectedClassId(initialClassId.toString());
    } else if (classes.length > 0) {
      setSelectedClassId(classes[0].id.toString());
    } else {
      setSelectedClassId('');
    }

    if (initialSubjectId) {
      setSelectedSubjectId(initialSubjectId.toString());
    } else {
      setSelectedSubjectId('');
    }

    setAttendanceDate(new Date().toISOString().split('T')[0]);
    setStudentRows([]);
    setIsExistingRecordMode(false);
    setFormError(null);
  }, [isOpen, initialClassId, initialSubjectId, classes]);

  // When class changes, fetch teacher assignments for this class to filter subjects
  useEffect(() => {
    if (!selectedClassId) {
      setAssignedSubjectIds([]);
      return;
    }

    academicService
      .getTeacherAssignments({ class_id: Number(selectedClassId) })
      .then((assignments: TeacherAssignment[]) => {
        const subIds = Array.from(new Set(assignments.map((a) => a.subject_id)));
        setAssignedSubjectIds(subIds);
        if (subIds.length > 0 && (!selectedSubjectId || !subIds.includes(Number(selectedSubjectId)))) {
          setSelectedSubjectId(subIds[0].toString());
        }
      })
      .catch(() => {
        setAssignedSubjectIds([]);
      });
  }, [selectedClassId]);

  // Load enrolled students & existing attendance records whenever class, subject, or date changes
  useEffect(() => {
    if (!selectedClassId || !selectedSubjectId || !attendanceDate) {
      setStudentRows([]);
      setIsExistingRecordMode(false);
      return;
    }

    let isMounted = true;
    setIsFetchingStudents(true);
    setFormError(null);

    Promise.all([
      // 1. Get active enrolled students in this class
      enrollmentService.getEnrollments({
        classId: Number(selectedClassId),
        status: 'active',
        limit: 100,
      }),
      // 2. Get existing attendance records for this date/class/subject
      attendanceService.getAttendance({
        classId: Number(selectedClassId),
        subjectId: Number(selectedSubjectId),
        date: attendanceDate,
        limit: 100,
      }),
    ])
      .then(([enrollRes, attRes]) => {
        if (!isMounted) return;

        const existingAttMap = new Map<number, { status: AttendanceStatus; remarks: string | null }>();
        attRes.attendance.forEach((att) => {
          existingAttMap.set(att.student.id, {
            status: att.status,
            remarks: att.remarks,
          });
        });

        const hasExisting = attRes.attendance.length > 0;
        setIsExistingRecordMode(hasExisting);

        const rows: StudentAttendanceRow[] = enrollRes.enrollments.map((enr) => {
          const existing = existingAttMap.get(enr.student.id);
          return {
            studentId: enr.student.id,
            studentNumber: enr.student.studentNumber,
            fullName: enr.student.fullName,
            status: existing ? existing.status : 'present',
            remarks: existing?.remarks || '',
          };
        });

        setStudentRows(rows);
      })
      .catch((err: any) => {
        if (!isMounted) return;
        setFormError(err?.message || 'Failed to load class roster.');
      })
      .finally(() => {
        if (isMounted) setIsFetchingStudents(false);
      });

    return () => {
      isMounted = false;
    };
  }, [selectedClassId, selectedSubjectId, attendanceDate]);

  if (!isOpen) return null;

  const handleStatusChange = (studentId: number, status: AttendanceStatus) => {
    setStudentRows((prev) =>
      prev.map((row) => (row.studentId === studentId ? { ...row, status } : row))
    );
  };

  const handleRemarksChange = (studentId: number, remarks: string) => {
    setStudentRows((prev) =>
      prev.map((row) => (row.studentId === studentId ? { ...row, remarks } : row))
    );
  };

  const handleSetAllStatus = (status: AttendanceStatus) => {
    setStudentRows((prev) => prev.map((row) => ({ ...row, status })));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!selectedClassId) {
      setFormError('Please select a class division.');
      return;
    }
    if (!selectedSubjectId) {
      setFormError('Please select an assigned subject.');
      return;
    }
    if (!attendanceDate) {
      setFormError('Please specify the attendance date.');
      return;
    }
    if (studentRows.length === 0) {
      setFormError('No active students found in this class division to record attendance.');
      return;
    }

    try {
      await onSubmit({
        classId: Number(selectedClassId),
        subjectId: Number(selectedSubjectId),
        attendanceDate,
        records: studentRows.map((r) => ({
          studentId: r.studentId,
          status: r.status,
          remarks: r.remarks.trim() || undefined,
        })),
      });
    } catch (err: any) {
      setFormError(err?.message || 'Failed to save bulk attendance.');
    }
  };

  const eligibleSubjects = subjects.filter(
    (s) => s.status === 'active' && (assignedSubjectIds.length === 0 || assignedSubjectIds.includes(s.id))
  );

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-3xl w-full max-h-[90vh] flex flex-col shadow-xl overflow-hidden">
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50 shrink-0">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
              <CalendarCheck className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Mark Class Attendance</h3>
              <p className="text-xs text-slate-500">
                Record or update student presence and participation for a scheduled session
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            disabled={isLoading}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors disabled:opacity-50"
            title="Close"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto p-6 space-y-4">
          {formError && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {/* Existing Records Notice */}
          {isExistingRecordMode && (
            <div className="flex items-center gap-2.5 p-3 bg-amber-50 border border-amber-200 rounded-xl text-amber-800 text-xs">
              <Info className="w-4 h-4 shrink-0 text-amber-600" />
              <span>
                Attendance has already been recorded for this date. Existing values are loaded and can be updated.
              </span>
            </div>
          )}

          {/* Selection Controls */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-4 bg-slate-50 border border-slate-200 rounded-2xl">
            {/* Class Selector */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Class Division <span className="text-rose-500">*</span>
              </label>
              <select
                value={selectedClassId}
                onChange={(e) => setSelectedClassId(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                disabled={isLoading || isFetchingStudents}
              >
                <option value="">Select Class</option>
                {classes
                  .filter((c) => c.status === 'active')
                  .map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.name} (Sem {c.semester}, Div {c.division})
                    </option>
                  ))}
              </select>
            </div>

            {/* Subject Selector */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Subject <span className="text-rose-500">*</span>
              </label>
              <select
                value={selectedSubjectId}
                onChange={(e) => setSelectedSubjectId(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                disabled={isLoading || isFetchingStudents || eligibleSubjects.length === 0}
              >
                <option value="">Select Subject</option>
                {eligibleSubjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.code})
                  </option>
                ))}
              </select>
            </div>

            {/* Date Selector */}
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Attendance Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={attendanceDate}
                onChange={(e) => setAttendanceDate(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono font-medium"
                disabled={isLoading || isFetchingStudents}
              />
            </div>
          </div>

          {/* Quick Status Batch Buttons */}
          {studentRows.length > 0 && !isFetchingStudents && (
            <div className="flex items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                <Users className="w-4 h-4 text-slate-500" />
                <span>Class Roster ({studentRows.length} Enrolled Students)</span>
              </div>

              <div className="flex items-center gap-1.5">
                <span className="text-[11px] text-slate-400 font-medium hidden sm:inline">Set All:</span>
                <button
                  type="button"
                  onClick={() => handleSetAllStatus('present')}
                  className="px-2.5 py-1 text-[11px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors"
                >
                  All Present
                </button>
                <button
                  type="button"
                  onClick={() => handleSetAllStatus('absent')}
                  className="px-2.5 py-1 text-[11px] font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-lg transition-colors"
                >
                  All Absent
                </button>
                <button
                  type="button"
                  onClick={() => handleSetAllStatus('late')}
                  className="px-2.5 py-1 text-[11px] font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 border border-amber-200 rounded-lg transition-colors"
                >
                  All Late
                </button>
              </div>
            </div>
          )}

          {/* Students Roster Table */}
          {isFetchingStudents ? (
            <div className="py-12 flex flex-col items-center justify-center space-y-2 text-slate-500">
              <Loader2 className="w-6 h-6 animate-spin text-indigo-600" />
              <span className="text-xs">Loading class enrollment roster...</span>
            </div>
          ) : studentRows.length === 0 ? (
            <div className="p-8 border border-dashed border-slate-200 rounded-2xl bg-slate-50 text-center text-xs text-slate-500">
              Select a class division and subject to load the enrolled students list.
            </div>
          ) : (
            <div className="border border-slate-200 rounded-2xl overflow-hidden">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 text-slate-600 font-semibold">
                    <th className="py-2.5 px-4">Student</th>
                    <th className="py-2.5 px-4 text-center">Status</th>
                    <th className="py-2.5 px-4">Remarks (Optional)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {studentRows.map((row) => (
                    <tr key={row.studentId} className="hover:bg-slate-50/60 transition-colors">
                      <td className="py-3 px-4">
                        <div className="font-semibold text-slate-900">{row.fullName}</div>
                        <div className="font-mono text-[11px] text-slate-400">{row.studentNumber}</div>
                      </td>
                      <td className="py-3 px-4 text-center">
                        <div className="inline-flex items-center gap-1 bg-slate-100 p-0.5 rounded-xl border border-slate-200">
                          <button
                            type="button"
                            onClick={() => handleStatusChange(row.studentId, 'present')}
                            className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] transition-colors flex items-center gap-1 ${
                              row.status === 'present'
                                ? 'bg-emerald-600 text-white shadow-sm'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            <CheckCircle2 className="w-3 h-3" />
                            <span>Present</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStatusChange(row.studentId, 'absent')}
                            className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] transition-colors flex items-center gap-1 ${
                              row.status === 'absent'
                                ? 'bg-rose-600 text-white shadow-sm'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            <XCircle className="w-3 h-3" />
                            <span>Absent</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleStatusChange(row.studentId, 'late')}
                            className={`px-2.5 py-1 rounded-lg font-semibold text-[11px] transition-colors flex items-center gap-1 ${
                              row.status === 'late'
                                ? 'bg-amber-600 text-white shadow-sm'
                                : 'text-slate-600 hover:text-slate-900'
                            }`}
                          >
                            <Clock className="w-3 h-3" />
                            <span>Late</span>
                          </button>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <input
                          type="text"
                          value={row.remarks}
                          onChange={(e) => handleRemarksChange(row.studentId, e.target.value)}
                          placeholder="e.g. Medical leave, late arrival"
                          className="w-full px-2.5 py-1.5 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-1 focus:ring-indigo-500"
                        />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Modal Footer */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100 shrink-0">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-semibold rounded-xl transition-colors disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading || isFetchingStudents || studentRows.length === 0}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving Attendance...</span>
                </>
              ) : (
                <span>Save Attendance</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default MarkAttendanceModal;
