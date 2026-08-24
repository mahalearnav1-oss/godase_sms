import React, { useState, useEffect } from 'react';
import { X, Loader2, AlertCircle, BookOpen } from 'lucide-react';
import { AddExamSubjectInput, ExamSubject } from '../../../types/exam';
import { Subject } from '../../../types/academic';

interface ExamSubjectModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: AddExamSubjectInput) => Promise<void>;
  availableSubjects: Subject[];
  isLoading: boolean;
  subjectToEdit?: ExamSubject | null;
}

export const ExamSubjectModal: React.FC<ExamSubjectModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  availableSubjects,
  isLoading,
  subjectToEdit,
}) => {
  const [subjectId, setSubjectId] = useState<string>('');
  const [maxMarks, setMaxMarks] = useState<number>(100);
  const [passingMarks, setPassingMarks] = useState<number>(40);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (subjectToEdit) {
      setSubjectId(subjectToEdit.subject_id.toString());
      setMaxMarks(subjectToEdit.max_marks);
      setPassingMarks(subjectToEdit.passing_marks);
    } else {
      setSubjectId(availableSubjects.length > 0 ? availableSubjects[0].id.toString() : '');
      setMaxMarks(100);
      setPassingMarks(40);
    }
    setFormError(null);
  }, [isOpen, subjectToEdit, availableSubjects]);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!subjectId) {
      setFormError('Please select a subject.');
      return;
    }
    if (maxMarks <= 0) {
      setFormError('Maximum marks must be greater than 0.');
      return;
    }
    if (passingMarks < 0) {
      setFormError('Passing marks cannot be negative.');
      return;
    }
    if (passingMarks > maxMarks) {
      setFormError('Passing marks cannot exceed maximum marks.');
      return;
    }

    try {
      await onSubmit({
        subjectId: Number(subjectId),
        maxMarks,
        passingMarks,
      });
    } catch (err: any) {
      setFormError(err?.message || 'Failed to configure exam subject.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full shadow-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600 border border-indigo-100">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">
                {subjectToEdit ? 'Edit Exam Subject' : 'Add Subject to Exam'}
              </h3>
              <p className="text-xs text-slate-500">Configure evaluation maximum and passing scores</p>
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

          {/* Subject Dropdown */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Subject <span className="text-rose-500">*</span>
            </label>
            {subjectToEdit ? (
              <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl text-xs font-medium text-slate-900">
                {subjectToEdit.subject_name} ({subjectToEdit.subject_code})
              </div>
            ) : (
              <select
                value={subjectId}
                onChange={(e) => setSubjectId(e.target.value)}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-medium"
                disabled={isLoading || availableSubjects.length === 0}
              >
                <option value="">Select Subject</option>
                {availableSubjects.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name} ({s.code}) &bull; {s.credits} Credits
                  </option>
                ))}
              </select>
            )}
          </div>

          {/* Marks Config */}
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Max Marks <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="1"
                max="1000"
                step="any"
                value={maxMarks}
                onChange={(e) => setMaxMarks(Number(e.target.value))}
                className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-indigo-500 font-mono"
                disabled={isLoading}
              />
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-semibold text-slate-700">
                Passing Marks <span className="text-rose-500">*</span>
              </label>
              <input
                type="number"
                min="0"
                max={maxMarks}
                step="any"
                value={passingMarks}
                onChange={(e) => setPassingMarks(Number(e.target.value))}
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
              disabled={isLoading || (!subjectToEdit && availableSubjects.length === 0)}
              className="px-5 py-2 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white text-xs font-semibold rounded-xl shadow-sm transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>{subjectToEdit ? 'Update Subject' : 'Add Subject'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default ExamSubjectModal;
