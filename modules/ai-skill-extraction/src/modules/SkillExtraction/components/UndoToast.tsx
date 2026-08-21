import React, { useEffect } from 'react';
import { RotateCcw, X } from 'lucide-react';

interface UndoToastProps {
  skillName: string;
  onUndo: () => void;
  onDismiss: () => void;
}

export const UndoToast: React.FC<UndoToastProps> = ({
  skillName,
  onUndo,
  onDismiss,
}) => {
  useEffect(() => {
    const timer = setTimeout(() => {
      onDismiss();
    }, 5000);
    return () => clearTimeout(timer);
  }, [onDismiss]);

  return (
    <div className="fixed bottom-6 right-6 z-50 flex items-center gap-3 p-4 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl animate-slideUp text-sm text-slate-200">
      <span>
        Removed <span className="font-semibold text-indigo-400">"{skillName}"</span>
      </span>

      <button
        type="button"
        onClick={onUndo}
        className="flex items-center gap-1 px-3 py-1 bg-indigo-600 hover:bg-indigo-500 text-white font-semibold text-xs rounded-lg shadow transition-colors cursor-pointer"
      >
        <RotateCcw className="w-3.5 h-3.5" /> Undo
      </button>

      <button
        type="button"
        onClick={onDismiss}
        className="text-slate-500 hover:text-slate-300 p-0.5"
      >
        <X className="w-4 h-4" />
      </button>
    </div>
  );
};
