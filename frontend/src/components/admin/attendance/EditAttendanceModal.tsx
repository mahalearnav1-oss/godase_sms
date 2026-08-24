import React, { useState, useEffect } from 'react';
import { X, Loader2, AlertCircle, Edit3 } from 'lucide-react';
import { Attendance, UpdateAttendanceInput, AttendanceStatus } from '../../../types/attendance';

interface EditAttendanceModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: UpdateAttendanceInput) => Promise<void>;
  attendance: Attendance | null;
  isLoading: boolean;
}

export const EditAttendanceModal: React.FC<EditAttendanceModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  attendance,
  isLoading,
}) => {
  const [status, setStatus] = useState<AttendanceStatus>('present');
  const [remarks, setRemarks] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (attendance) {
      setStatus(attendance.status);
      setRemarks(attendance.remarks || '');
    } else {
      setStatus('present');
      setRemarks('');
    }
    setFormError(null);
  }, [isOpen, attendance]);

  if (!isOpen || !attendance) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    try {
      await onSubmit({
        status,
        remarks: remarks.trim() || undefined,
      });
    } catch (err: any) {
      setFormError(err?.message || 'Failed to update attendance record.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full shadow-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-100">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Edit Attendance Record</h3>
              <p className="text-xs text-slate-500">Update status or notes for this session</p>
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

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {formError && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {/* Record Info Overview */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 text-xs">
            <div className="font-semibold text-slate-900 flex items-center justify-between">
              <span>{attendance.student.fullName}</span>
              <span className="font-mono text-slate-500">{attendance.student.studentNumber}</span>
            </div>
            <div className="text-slate-600">
              {attendance.class.name} (Div {attendance.class.division}) &bull; {attendance.subject.name}
            </div>
            <div className="text-[11px] text-slate-400 font-mono">
              Date: {attendance.attendanceDate} &bull; Marked by: {attendance.markedBy.name}
            </div>
          </div>

          {/* Status Field */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Attendance Status <span className="text-rose-500">*</span>
            </label>
            <select
              value={status}
              onChange={(e) => setStatus(e.target.value as AttendanceStatus)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
              disabled={isLoading}
            >
              <option value="present">Present</option>
              <option value="absent">Absent</option>
              <option value="late">Late</option>
            </select>
          </div>

          {/* Remarks Field */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">Remarks / Reason</label>
            <textarea
              rows={3}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="e.g. Medical excuse, bus delay, permission granted"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              disabled={isLoading}
            />
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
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
              disabled={isLoading}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Updating...</span>
                </>
              ) : (
                <span>Update Record</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditAttendanceModal;
