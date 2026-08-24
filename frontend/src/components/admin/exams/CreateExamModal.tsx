import React, { useState, useEffect } from 'react';
import { X, Loader2, AlertCircle, Award } from 'lucide-react';
import { CreateExamInput, ExamType, Exam } from '../../../types/exam';
import { ClassEntity } from '../../../types/academic';

interface CreateExamModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: CreateExamInput) => Promise<void>;
  classes: ClassEntity[];
  isLoading: boolean;
  examToEdit?: Exam | null;
}

export const CreateExamModal: React.FC<CreateExamModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  classes,
  isLoading,
  examToEdit,
}) => {
  const [name, setName] = useState('');
  const [academicYear, setAcademicYear] = useState('2026-27');
  const [classId, setClassId] = useState<string>('');
  const [examType, setExamType] = useState<ExamType>('midterm');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (examToEdit) {
      setName(examToEdit.name);
      setAcademicYear(examToEdit.academic_year);
      setClassId(examToEdit.class_id.toString());
      setExamType(examToEdit.exam_type);
      setStartDate(examToEdit.start_date);
      setEndDate(examToEdit.end_date);
    } else {
      setName('');
      setAcademicYear('2026-27');
      setClassId(classes.length > 0 ? classes[0].id.toString() : '');
      setExamType('midterm');
      setStartDate('');
      setEndDate('');
    }
    setFormError(null);
  }, [isOpen, examToEdit, classes]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!name.trim()) {
      setFormError('Examination title is required.');
      return;
    }
    if (!classId) {
      setFormError('Please select the class cohort.');
      return;
    }
    if (!startDate || !endDate) {
      setFormError('Start date and end date are required.');
      return;
    }
    if (new Date(endDate) < new Date(startDate)) {
      setFormError('End date must be on or after start date.');
      return;
    }

    try {
      await onSubmit({
        name: name.trim(),
        academicYear: academicYear.trim(),
        classId: Number(classId),
        examType,
        startDate,
        endDate,
      });
    } catch (err: any) {
      setFormError(err?.message || 'Failed to save examination.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-lg w-full shadow-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {examToEdit ? 'Edit Examination' : 'Create Examination'}
              </h3>
              <p className="text-xs text-slate-500">Configure exam schedule and cohort</p>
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

        {/* Form */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {formError && (
            <div className="flex items-start gap-2.5 p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          {/* Exam Name */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Examination Title <span className="text-rose-500">*</span>
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Mid Term Examination 2026"
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
              disabled={isLoading}
            />
          </div>

          {/* Academic Year & Exam Type */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Academic Year <span className="text-rose-500">*</span>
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
                Exam Type <span className="text-rose-500">*</span>
              </label>
              <select
                value={examType}
                onChange={(e) => setExamType(e.target.value as ExamType)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                disabled={isLoading}
              >
                <option value="unit_test">Unit Test</option>
                <option value="midterm">Midterm</option>
                <option value="final">Final Exam</option>
                <option value="practical">Practical</option>
                <option value="internal">Internal Assessment</option>
              </select>
            </div>
          </div>

          {/* Class Cohort */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Class Cohort / Division <span className="text-rose-500">*</span>
            </label>
            <select
              value={classId}
              onChange={(e) => setClassId(e.target.value)}
              className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
              disabled={isLoading || Boolean(examToEdit)}
            >
              <option value="">Select Class</option>
              {classes
                .filter((c) => c.status === 'active')
                .map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name} (Semester {c.semester}, Division {c.division})
                  </option>
                ))}
            </select>
            {examToEdit && (
              <p className="text-[11px] text-slate-400">Class cohort cannot be altered once created.</p>
            )}
          </div>

          {/* Dates */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Start Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={startDate}
                onChange={(e) => setStartDate(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                End Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                value={endDate}
                onChange={(e) => setEndDate(e.target.value)}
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
              disabled={isLoading}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>{examToEdit ? 'Update Exam' : 'Create Exam'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default CreateExamModal;
