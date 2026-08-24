import React, { useState, useEffect } from 'react';
import { X, Loader2, AlertCircle, ArrowRightLeft, Info } from 'lucide-react';
import { Enrollment, TransferEnrollmentInput } from '../../../types/enrollment';
import { Course, ClassEntity } from '../../../types/academic';

interface TransferModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: TransferEnrollmentInput) => Promise<void>;
  enrollment: Enrollment | null;
  courses: Course[];
  classes: ClassEntity[];
  isLoading: boolean;
}

export const TransferModal: React.FC<TransferModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  enrollment,
  courses,
  classes,
  isLoading,
}) => {
  const [selectedCourseId, setSelectedCourseId] = useState<string>('');
  const [selectedClassId, setSelectedClassId] = useState<string>('');
  const [academicYear, setAcademicYear] = useState<string>('2026-27');
  const [enrollmentDate, setEnrollmentDate] = useState<string>(
    new Date().toISOString().split('T')[0]
  );
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (enrollment) {
      setSelectedCourseId(enrollment.course.id.toString());
      setAcademicYear(enrollment.academicYear);
      setEnrollmentDate(new Date().toISOString().split('T')[0]);
    } else {
      setSelectedCourseId(courses[0]?.id.toString() || '');
      setAcademicYear('2026-27');
    }
    setFormError(null);
  }, [isOpen, enrollment, courses]);

  // Filter available classes (active and different from current class)
  const availableClasses = classes.filter(
    (c) =>
      c.status === 'active' &&
      (!selectedCourseId || c.course_id === Number(selectedCourseId)) &&
      (!enrollment || c.id !== enrollment.class.id)
  );

  useEffect(() => {
    if (availableClasses.length > 0) {
      setSelectedClassId(availableClasses[0].id.toString());
    } else {
      setSelectedClassId('');
    }
  }, [selectedCourseId, classes, enrollment]);

  if (!isOpen || !enrollment) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!selectedClassId) {
      setFormError('Please select a target class division to transfer the student.');
      return;
    }

    try {
      await onSubmit({
        classId: Number(selectedClassId),
        academicYear: academicYear.trim() || undefined,
        enrollmentDate: enrollmentDate || undefined,
      });
    } catch (err: any) {
      setFormError(err?.message || 'Failed to transfer student');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full shadow-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600 border border-amber-100">
              <ArrowRightLeft className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Transfer Student</h3>
              <p className="text-xs text-slate-500">
                Move student to a different class division or program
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

        {/* Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {formError && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {/* Current Enrollment Summary */}
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 text-xs">
            <div className="font-semibold text-slate-900 flex items-center justify-between">
              <span>{enrollment.student.fullName}</span>
              <span className="font-mono text-slate-500">{enrollment.student.studentNumber}</span>
            </div>
            <div className="text-slate-600">
              Current Class: <strong className="text-slate-800">{enrollment.class.name} (Div {enrollment.class.division})</strong> &bull; {enrollment.course.name}
            </div>
            <div className="text-[11px] text-slate-500 font-mono">
              Academic Year: {enrollment.academicYear} &bull; Enrolled: {enrollment.enrollmentDate}
            </div>
          </div>

          {/* Preservation Notice */}
          <div className="flex items-start gap-2 p-3 bg-indigo-50/60 border border-indigo-100 rounded-xl text-indigo-800 text-[11px] leading-relaxed">
            <Info className="w-4 h-4 shrink-0 mt-0.5 text-indigo-600" />
            <span>
              This transfer will mark the current enrollment as <strong>completed</strong> and create a new <strong>active</strong> enrollment record. Full academic history is preserved.
            </span>
          </div>

          {/* New Course Selector */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Target Course / Program <span className="text-rose-500">*</span>
            </label>
            <select
              value={selectedCourseId}
              onChange={(e) => setSelectedCourseId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              disabled={isLoading}
            >
              {courses
                .filter((c) => c.status === 'active')
                .map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.name} ({course.code})
                  </option>
                ))}
            </select>
          </div>

          {/* New Class Selector */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Target Class Division <span className="text-rose-500">*</span>
            </label>
            <select
              value={selectedClassId}
              onChange={(e) => setSelectedClassId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500"
              disabled={isLoading || availableClasses.length === 0}
            >
              {availableClasses.length === 0 ? (
                <option value="">No alternative active classes found</option>
              ) : (
                availableClasses.map((cl) => (
                  <option key={cl.id} value={cl.id}>
                    {cl.name} (Semester {cl.semester}, Division {cl.division}, {cl.academic_year})
                  </option>
                ))
              )}
            </select>
          </div>

          {/* Academic Year & Transfer Date */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Academic Year
              </label>
              <input
                type="text"
                value={academicYear}
                onChange={(e) => setAcademicYear(e.target.value)}
                placeholder="2026-27"
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Transfer Effective Date
              </label>
              <input
                type="date"
                value={enrollmentDate}
                onChange={(e) => setEnrollmentDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                disabled={isLoading}
              />
            </div>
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
              disabled={isLoading || !selectedClassId}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Transferring...</span>
                </>
              ) : (
                <span>Confirm Transfer</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TransferModal;
