import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export function Toast({ toast, onClose }) {
  if (!toast) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex items-center space-x-3 bg-[#0c0c0c] border border-[#fab50d] rounded-2xl px-4 py-3 shadow-[0_0_25px_rgba(250,181,13,0.35)] select-none animate-in fade-in slide-in-from-bottom-3 duration-200 max-w-md">
      <div className="shrink-0">
        {toast.type === 'error' ? (
          <AlertCircle className="w-5 h-5 text-red-400" />
        ) : toast.type === 'info' ? (
          <Info className="w-5 h-5 text-[#fab50d]" />
        ) : (
          <CheckCircle2 className="w-5 h-5 text-[#fab50d]" />
        )}
      </div>

      <div className="flex-1 pr-2">
        {toast.title && (
          <div className="text-xs font-bold text-gray-100">{toast.title}</div>
        )}
        <div className="text-xs text-gray-300 mt-0.5 leading-snug">{toast.message}</div>
      </div>

      <button
        onClick={onClose}
        className="p-1 text-gray-400 hover:text-white rounded-lg hover:bg-gray-800 transition-colors shrink-0"
      >
        <X className="w-3.5 h-3.5" />
      </button>
    </div>
  );
}
