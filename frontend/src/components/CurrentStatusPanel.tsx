import React from 'react';
import { WorkerStatus } from '../types';
import { Check, X, ShieldAlert, User } from 'lucide-react';

interface CurrentStatusPanelProps {
  workers: WorkerStatus[];
}

export const CurrentStatusPanel: React.FC<CurrentStatusPanelProps> = ({ workers }) => {
  return (
    <div className="glass-panel p-4 rounded-2xl flex flex-col h-[440px]">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <User className="w-4 h-4 text-amber-400" />
          <h3 className="text-sm font-bold text-slate-200">Tracked Worker PPE Status</h3>
        </div>
        <span className="text-xs font-mono-code bg-slate-800 px-2 py-0.5 rounded text-slate-400">
          {workers.length} Detected
        </span>
      </div>

      <div className="flex-1 overflow-y-auto mt-3 space-y-2.5 pr-1">
        {workers.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-2">
            <User className="w-8 h-8 opacity-40" />
            <p className="text-xs">No workers detected in live view</p>
          </div>
        ) : (
          workers.map((worker) => (
            <div
              key={worker.worker_id}
              className={`p-3 rounded-xl border transition-all ${
                worker.is_compliant
                  ? 'bg-slate-900/60 border-slate-800'
                  : 'bg-rose-950/20 border-rose-500/30'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="font-mono-code font-bold text-sm text-slate-200">{worker.worker_id}</span>
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    worker.is_compliant
                      ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                      : 'bg-rose-500/20 text-rose-400 border-rose-500/30'
                  }`}
                >
                  {worker.is_compliant ? '✓ COMPLIANT' : '⚠️ PPE VIOLATION'}
                </span>
              </div>

              {/* PPE Items Checklist */}
              <div className="mt-2.5 grid grid-cols-3 gap-2">
                {/* Helmet */}
                <div
                  className={`p-1.5 rounded-lg border text-[11px] flex items-center justify-between ${
                    worker.helmet
                      ? 'bg-slate-800/40 border-slate-700/50 text-slate-300'
                      : 'bg-rose-900/30 border-rose-500/40 text-rose-300 font-semibold'
                  }`}
                >
                  <span>Helmet</span>
                  {worker.helmet ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <X className="w-3.5 h-3.5 text-rose-400" />}
                </div>

                {/* Vest */}
                <div
                  className={`p-1.5 rounded-lg border text-[11px] flex items-center justify-between ${
                    worker.vest
                      ? 'bg-slate-800/40 border-slate-700/50 text-slate-300'
                      : 'bg-rose-900/30 border-rose-500/40 text-rose-300 font-semibold'
                  }`}
                >
                  <span>Vest</span>
                  {worker.vest ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <X className="w-3.5 h-3.5 text-rose-400" />}
                </div>

                {/* Boots */}
                <div
                  className={`p-1.5 rounded-lg border text-[11px] flex items-center justify-between ${
                    worker.boots
                      ? 'bg-slate-800/40 border-slate-700/50 text-slate-300'
                      : 'bg-rose-900/30 border-rose-500/40 text-rose-300 font-semibold'
                  }`}
                >
                  <span>Boots</span>
                  {worker.boots ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <X className="w-3.5 h-3.5 text-rose-400" />}
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
