import React from 'react';
import { AlertTriangle, CheckCircle2, X, Loader2 } from 'lucide-react';
import { EnrollmentStatus } from '../../../types/enrollment';

interface EnrollmentStatusDialogProps {
  isOpen: boolean;
  studentName: string;
  classNameLabel: string;
  targetStatus: EnrollmentStatus;
  onClose: () => void;
  onConfirm: () => Promise<void>;
  isLoading: boolean;
}

export const EnrollmentStatusDialog: React.FC<EnrollmentStatusDialogProps> = ({
  isOpen,
  studentName,
  classNameLabel,
  targetStatus,
  onClose,
  onConfirm,
  isLoading,
}) => {
  if (!isOpen) return null;

  const isComplete = targetStatus === 'completed';
  const isCancel = targetStatus === 'cancelled';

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
            isCancel
              ? 'bg-rose-50 text-rose-600 border-rose-100'
              : isComplete
              ? 'bg-blue-50 text-blue-600 border-blue-100'
              : 'bg-emerald-50 text-emerald-600 border-emerald-100'
          }`}
        >
          {isCancel ? (
            <AlertTriangle className="w-7 h-7" />
          ) : (
            <CheckCircle2 className="w-7 h-7" />
          )}
        </div>

        <div className="space-y-2">
          <h3 className="text-xl font-bold text-slate-900 tracking-tight">
            {isComplete
              ? 'Complete Enrollment?'
              : isCancel
              ? 'Cancel Enrollment?'
              : 'Reactivate Enrollment?'}
          </h3>
          <p className="text-sm text-slate-500 leading-relaxed">
            {isComplete ? (
              <>
                Mark enrollment of <strong className="text-slate-800">{studentName}</strong> in <strong className="text-slate-800">{classNameLabel}</strong> as completed? The historical record will be preserved, and the student will become eligible for new enrollments.
              </>
            ) : isCancel ? (
              <>
                Are you sure you want to cancel the enrollment of <strong className="text-slate-800">{studentName}</strong> in <strong className="text-slate-800">{classNameLabel}</strong>?
              </>
            ) : (
              <>
                Reactivate this enrollment for <strong className="text-slate-800">{studentName}</strong> in <strong className="text-slate-800">{classNameLabel}</strong>?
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
            Go Back
          </button>
          <button
            type="button"
            onClick={onConfirm}
            disabled={isLoading}
            className={`flex-1 py-2.5 px-4 text-white font-semibold text-sm rounded-xl transition-colors shadow-sm flex items-center justify-center gap-2 disabled:opacity-60 ${
              isCancel
                ? 'bg-rose-600 hover:bg-rose-700 active:bg-rose-800'
                : isComplete
                ? 'bg-blue-600 hover:bg-blue-700 active:bg-blue-800'
                : 'bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800'
            }`}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Updating...</span>
              </>
            ) : (
              <span>
                {isComplete ? 'Mark Completed' : isCancel ? 'Cancel Enrollment' : 'Activate'}
              </span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default EnrollmentStatusDialog;
