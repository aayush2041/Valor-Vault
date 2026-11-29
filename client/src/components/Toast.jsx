import React from 'react';
import { useStore } from '../context/StoreContext';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';

export default function Toast() {
  const { toasts, removeToast } = useStore();

  if (!toasts.length) return null;

  return (
    <div className="fixed bottom-5 right-5 z-50 flex flex-col space-y-2.5 pointer-events-none max-w-sm w-full px-4 sm:px-0">
      {toasts.map((toast) => {
        let icon = <Info className="w-5 h-5 text-[#FFB800] shrink-0" />;
        let borderClass = 'border-[#FFB800]/40 bg-[#171D2A]/95 text-[#F7FAFC] shadow-[0_10px_25px_-5px_rgba(45,212,191,0.15)]';

        if (toast.type === 'success') {
          icon = <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />;
          borderClass = 'border-emerald-500/40 bg-[#171D2A]/95 text-[#F7FAFC] shadow-[0_10px_25px_-5px_rgba(16,185,129,0.15)]';
        } else if (toast.type === 'error') {
          icon = <AlertCircle className="w-5 h-5 text-rose-400 shrink-0" />;
          borderClass = 'border-rose-500/40 bg-[#171D2A]/95 text-[#F7FAFC] shadow-[0_10px_25px_-5px_rgba(244,63,94,0.15)]';
        }

        return (
          <div
            key={toast.id}
            role="alert"
            className={`pointer-events-auto flex items-center justify-between p-4 rounded-2xl border backdrop-blur-md text-xs sm:text-sm font-semibold ${borderClass} animate-in slide-in-from-bottom-3 duration-200`}
          >
            <div className="flex items-center space-x-3 min-w-0">
              {icon}
              <span className="leading-snug truncate">{toast.message}</span>
            </div>
            <button
              onClick={() => removeToast(toast.id)}
              aria-label="Dismiss notification"
              className="text-[#718096] hover:text-[#F7FAFC] p-1 ml-2 transition-colors cursor-pointer rounded-lg hover:bg-[#1F2737]"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
