import React from 'react';
import { AlertTriangle, CheckCircle2, X, Loader2 } from 'lucide-react';
import { Student } from '../../types/student';

interface StudentStatusDialogProps {
  isOpen: boolean;
  student: Student | null;
  targetStatus: 'active' | 'inactive';
  onClose: () => void;
  onConfirm: () => Promise<void>;
  isLoading: boolean;
}

export const StudentStatusDialog: React.FC<StudentStatusDialogProps> = ({
  isOpen,
  student,
  targetStatus,
  onClose,
  onConfirm,
  isLoading,
}) => {
  if (!isOpen || !student) return null;

  const isDeactivating = targetStatus === 'inactive';

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 max-w-md w-full shadow-xl space-y-5 text-center relative">
        <button
          onClick={onClose}
          disabled={isLoading}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors disabled:opacity-50"
          title="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        <div
          className={`inline-flex p-3.5 rounded-2xl border shadow-sm ${
            isDeactivating
              ? 'bg-rose-50 text-rose-600 border-rose-100'
              : 'bg-emerald-50 text-emerald-600 border-emerald-100'
          }`}
        >
          {isDeactivating ? (
            <AlertTriangle className="w-7 h-7" />
          ) : (
            <CheckCircle2 className="w-7 h-7" />
          )}
        </div>

        <div className="space-y-2">
          <h3 className="text-xl font-bold text-slate-900 tracking-tight">
            {isDeactivating ? 'Deactivate Student?' : 'Reactivate Student?'}
          </h3>
          <p className="text-sm text-slate-500 leading-relaxed">
            {isDeactivating ? (
              <>
                Are you sure you want to deactivate{' '}
                <strong className="text-slate-800">{student.full_name}</strong>{' '}
                ({student.student_number})? This will immediately prevent the student from logging in and accessing the system.
              </>
            ) : (
              <>
                Are you sure you want to reactivate{' '}
                <strong className="text-slate-800">{student.full_name}</strong>{' '}
                ({student.student_number})? This will restore portal access for the student.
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
              isDeactivating
                ? 'bg-rose-600 hover:bg-rose-700 active:bg-rose-800'
                : 'bg-emerald-600 hover:bg-emerald-700 active:bg-emerald-800'
            }`}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Processing...</span>
              </>
            ) : (
              <span>{isDeactivating ? 'Deactivate' : 'Reactivate'}</span>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default StudentStatusDialog;
