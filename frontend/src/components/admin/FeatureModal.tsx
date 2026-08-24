import React from 'react';
import { Sparkles, X } from 'lucide-react';

interface FeatureModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description?: string;
}

export const FeatureModal: React.FC<FeatureModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 max-w-md w-full shadow-xl space-y-5 text-center relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors"
          title="Close modal"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="inline-flex p-3.5 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-100 shadow-sm">
          <Sparkles className="w-7 h-7" />
        </div>

        <div className="space-y-2">
          <h3 className="text-xl font-bold text-slate-900 tracking-tight">
            {title}
          </h3>
          <p className="text-sm text-slate-500 leading-relaxed">
            {description ||
              'This module is scheduled to be implemented in a subsequent development task.'}
          </p>
        </div>

        <div className="p-3 bg-slate-50 border border-slate-100 rounded-xl text-xs text-slate-600">
          <strong>Task 3 Scope:</strong> Admin Application Layout & Dashboard foundation active.
        </div>

        <button
          onClick={onClose}
          className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-semibold text-sm rounded-xl transition-colors shadow-sm"
        >
          Got It
        </button>
      </div>
    </div>
  );
};

export default FeatureModal;
