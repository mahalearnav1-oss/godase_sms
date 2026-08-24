import React, { useState } from 'react';
import { AlertTriangle, X, Trash2 } from 'lucide-react';
import { Notice } from '../../../types/notice';
import { noticeService } from '../../../services/notice.service';

interface DeleteNoticeDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  notice: Notice | null;
}

export const DeleteNoticeDialog: React.FC<DeleteNoticeDialogProps> = ({
  isOpen,
  onClose,
  onSuccess,
  notice,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen || !notice) return null;

  const handleDelete = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      await noticeService.deleteNotice(notice.id);
      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to delete notice');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
        
        {/* Header */}
        <div className="p-5 bg-rose-50 border-b border-rose-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-rose-100 text-rose-600 rounded-xl">
              <AlertTriangle className="w-5 h-5" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-rose-950">Delete Notice</h3>
              <p className="text-xs text-rose-700/80">Permanent removal of institutional announcement</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg hover:bg-slate-200"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6 space-y-4 text-xs text-slate-600">
          {errorMessage && (
            <div className="p-3 bg-rose-50 border border-rose-200 text-rose-700 rounded-xl font-medium">
              {errorMessage}
            </div>
          )}

          <p>Are you sure you want to delete this notice announcement?</p>

          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 font-medium">
            <div className="text-slate-900 font-bold">{notice.title}</div>
            <div className="text-slate-500 text-[11px]">
              Audience: <span className="font-semibold capitalize text-slate-700">{notice.audience}</span> &bull; Priority: <span className="font-semibold capitalize text-slate-700">{notice.priority}</span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-100 flex items-center justify-end gap-2.5">
          <button
            onClick={onClose}
            disabled={isLoading}
            className="px-4 py-2 text-xs font-semibold text-slate-600 hover:bg-slate-200 rounded-xl transition-colors"
          >
            Cancel
          </button>
          <button
            onClick={handleDelete}
            disabled={isLoading}
            className="px-4 py-2 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-xl shadow-xs transition-colors disabled:opacity-50 flex items-center gap-1.5"
          >
            <Trash2 className="w-3.5 h-3.5" />
            <span>{isLoading ? 'Deleting...' : 'Delete Notice'}</span>
          </button>
        </div>

      </div>
    </div>
  );
};

export default DeleteNoticeDialog;
