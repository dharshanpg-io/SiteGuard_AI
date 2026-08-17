import React, { useEffect, useState } from 'react';
import { AlertEvent } from '../types';
import { AlertTriangle, X } from 'lucide-react';

interface AlertBannerProps {
  alert: AlertEvent | null;
  onDismiss: () => void;
}

export const AlertBanner: React.FC<AlertBannerProps> = ({ alert, onDismiss }) => {
  if (!alert) return null;

  return (
    <div className="fixed bottom-6 right-6 z-50 animate-bounce max-w-md w-full glass-panel-rose p-4 rounded-2xl border border-rose-500/40 shadow-2xl shadow-rose-950/60 flex items-start space-x-3">
      <div className="p-2 rounded-xl bg-rose-500 text-slate-950 font-bold shrink-0">
        <AlertTriangle className="w-5 h-5 fill-current" />
      </div>
      <div className="flex-1">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-bold text-rose-300 tracking-wide uppercase font-mono-code">
            ⚠️ PPE VIOLATION DETECTED
          </h4>
          <button
            onClick={onDismiss}
            className="text-slate-400 hover:text-slate-200 p-0.5 rounded-lg hover:bg-slate-800"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        <p className="mt-1 text-xs text-slate-200 font-semibold">
          {alert.worker_id} - <span className="text-rose-400">{alert.violation_type.replace(/_/g, ' ')}</span>
        </p>
        <p className="mt-0.5 text-[10px] text-slate-400 font-mono-code">
          {new Date(alert.timestamp).toLocaleTimeString()}
        </p>
      </div>
    </div>
  );
};
