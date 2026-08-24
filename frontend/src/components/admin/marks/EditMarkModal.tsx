import React, { useState, useEffect } from 'react';
import { X, Loader2, AlertCircle, Edit3 } from 'lucide-react';
import { StudentMark, UpdateMarkInput } from '../../../types/mark';

interface EditMarkModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSubmit: (data: UpdateMarkInput) => Promise<void>;
  mark: StudentMark | null;
  isLoading: boolean;
}

export const EditMarkModal: React.FC<EditMarkModalProps> = ({
  isOpen,
  onClose,
  onSubmit,
  mark,
  isLoading,
}) => {
  const [marksObtained, setMarksObtained] = useState<string>('');
  const [remarks, setRemarks] = useState<string>('');
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (mark) {
      setMarksObtained(mark.marks_obtained.toString());
      setRemarks(mark.remarks || '');
    } else {
      setMarksObtained('');
      setRemarks('');
    }
    setFormError(null);
  }, [isOpen, mark]);

  if (!isOpen || !mark) return null;

  const maxMarks = mark.max_marks || 100;
  const passingMarks = mark.passing_marks || 40;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    const num = Number(marksObtained);
    if (marksObtained.trim() === '' || isNaN(num) || num < 0) {
      setFormError('Please enter a valid non-negative marks score.');
      return;
    }
    if (num > maxMarks) {
      setFormError(`Marks cannot exceed maximum score of ${maxMarks}.`);
      return;
    }

    try {
      await onSubmit({
        marksObtained: num,
        remarks: remarks.trim() || undefined,
      });
    } catch (err: any) {
      setFormError(err?.message || 'Failed to update marks.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full shadow-xl overflow-hidden">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-100 bg-slate-50/50">
          <div className="flex items-center gap-3">
            <div className="p-2 rounded-xl bg-teal-50 text-teal-700 border border-teal-200/80">
              <Edit3 className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-base font-bold text-slate-900">Edit Student Mark</h3>
              <p className="text-xs text-slate-500">Update evaluation score or faculty notes</p>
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

          {/* Metadata overview */}
          <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-xl space-y-1 text-xs">
            <div className="font-semibold text-slate-900 flex items-center justify-between">
              <span>{mark.student_name}</span>
              <span className="font-mono text-teal-700 font-bold">{mark.student_number}</span>
            </div>
            <div className="text-slate-600">
              {mark.subject_name} ({mark.subject_code}) &bull; {mark.exam_name}
            </div>
            <div className="text-[11px] text-slate-400 font-mono">
              Max: {maxMarks} &bull; Pass: {passingMarks}
            </div>
          </div>

          {/* Marks Input */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">
              Marks Obtained <span className="text-rose-500">*</span>
            </label>
            <input
              type="number"
              min="0"
              max={maxMarks}
              step="any"
              value={marksObtained}
              onChange={(e) => setMarksObtained(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-teal-500 font-mono font-bold"
              disabled={isLoading}
            />
          </div>

          {/* Remarks */}
          <div className="space-y-1">
            <label className="block text-xs font-semibold text-slate-700">Remarks</label>
            <textarea
              rows={3}
              value={remarks}
              onChange={(e) => setRemarks(e.target.value)}
              placeholder="e.g. Excellent solution, revision needed"
              className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-teal-500"
              disabled={isLoading}
            />
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-100">
            <button
              type="button"
              onClick={onClose}
              disabled={isLoading}
              className="btn-secondary"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isLoading}
              className="btn-primary"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Saving...</span>
                </>
              ) : (
                <span>Update Mark</span>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default EditMarkModal;
