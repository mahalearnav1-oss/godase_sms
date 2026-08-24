import React from 'react';
import { Award, X, Loader2 } from 'lucide-react';
import { Exam, ExamStatus } from '../../../types/exam';

interface PublishExamDialogProps {
  isOpen: boolean;
  exam: Exam | null;
  targetStatus: ExamStatus;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  isLoading: boolean;
}

export const PublishExamDialog: React.FC<PublishExamDialogProps> = ({
  isOpen,
  exam,
  targetStatus,
  onClose,
  onConfirm,
  isLoading,
}) => {
  if (!isOpen || !exam) return null;

  const isPublishing = targetStatus === 'published';
  const isCompleting = targetStatus === 'completed';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-md w-full shadow-xl space-y-5 text-center relative">
        <button
          onClick={onClose}
          disabled={isLoading}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors disabled:opacity-50"
          title="Close"
        >
          <X className="w-5 h-5" />
        </button>

        <div
          className={`inline-flex p-3.5 rounded-2xl border shadow-sm ${
            isPublishing
              ? 'bg-indigo-50 text-indigo-600 border-indigo-100'
              : isCompleting
              ? 'bg-emerald-50 text-emerald-600 border-emerald-100'
              : 'bg-slate-100 text-slate-600 border-slate-200'
          }`}
        >
          <Award className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <h3 className="text-xl font-bold text-slate-900 tracking-tight">
            {isPublishing
              ? 'Publish Examination Results?'
              : isCompleting
              ? 'Mark Exam as Completed?'
              : 'Revert Exam to Draft?'}
          </h3>
          <p className="text-sm text-slate-500 leading-relaxed">
            {isPublishing ? (
              <>
                Publishing <strong className="text-slate-800">{exam.name}</strong> will make student grades, subject scores, and summary cards visible to students in the student portal.
              </>
            ) : isCompleting ? (
              <>
                Marking <strong className="text-slate-800">{exam.name}</strong> as completed will archive final results and mark the academic term cycle done.
              </>
            ) : (
              <>
                Reverting <strong className="text-slate-800">{exam.name}</strong> to draft will hide results from the student portal.
              </>
            )}
          </p>
        </div>

        <div className="flex items-center gap-3 pt-2">
          <button
            type="button"
            onClick={onClose}
            disabled={isLoading}
            className="flex-1 py-2.5 px-4 bg-slate-100 hover:bg-slate-200 active:bg-slate-300 text-slate-700 font-semibold text-sm rounded-xl transition-colors disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`flex-1 py-2.5 px-4 text-white font-semibold text-sm rounded-xl transition-colors shadow-sm flex items-center justify-center gap-2 disabled:opacity-60 ${
              isPublishing
                ? 'bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800'
                : isCompleting
                ? 'bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800'
                : 'bg-slate-700 hover:bg-slate-800'
            }`}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Updating...</span>
              </>
            ) : (
              <span>
                {isPublishing ? 'Publish Results' : isCompleting ? 'Mark Completed' : 'Set to Draft'}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default PublishExamDialog;
