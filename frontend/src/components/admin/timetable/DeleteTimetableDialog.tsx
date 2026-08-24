import React, { useState } from 'react';
import { AlertTriangle, X, Trash2 } from 'lucide-react';
import { TimetableSlot } from '../../../types/timetable';
import { timetableService } from '../../../services/timetable.service';

interface DeleteTimetableDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
  slot: TimetableSlot | null;
}

export const DeleteTimetableDialog: React.FC<DeleteTimetableDialogProps> = ({
  isOpen,
  onClose,
  onSuccess,
  slot,
}) => {
  const [isLoading, setIsLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  if (!isOpen || !slot) return null;

  const handleDelete = async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      await timetableService.deleteTimetableSlot(slot.id);
      onSuccess();
      onClose();
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to delete timetable slot');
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
              <h3 className="text-sm font-bold text-rose-950">Delete Scheduled Slot</h3>
              <p className="text-xs text-rose-700/80">Permanent removal of timetable lecture</p>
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

          <p>Are you sure you want to remove this lecture slot from the timetable?</p>

          <div className="p-3 bg-slate-50 border border-slate-200 rounded-xl space-y-1.5 font-medium">
            <div>
              <span className="text-slate-400 font-normal">Subject: </span>
              <span className="text-slate-900 font-bold">{slot.subject?.name}</span>
            </div>
            <div>
              <span className="text-slate-400 font-normal">Class: </span>
              <span className="text-slate-800">{slot.class?.name} (Div {slot.class?.division})</span>
            </div>
            <div>
              <span className="text-slate-400 font-normal">Schedule: </span>
              <span className="text-teal-700 font-mono font-bold">
                {slot.day_of_week}, {slot.start_time} - {slot.end_time} ({slot.room})
              </span>
            </div>
            <div>
              <span className="text-slate-400 font-normal">Faculty: </span>
              <span className="text-slate-800">{slot.teacher?.fullName}</span>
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
            <span>{isLoading ? 'Deleting...' : 'Delete Slot'}</span>
          </button>
        </div>

      </div>
    </div>
  );
};

export default DeleteTimetableDialog;
