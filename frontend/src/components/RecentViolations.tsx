import React, { useState } from 'react';
import { AlertEvent } from '../types';
import { AlertOctagon, Clock, ExternalLink, Image } from 'lucide-react';

interface RecentViolationsProps {
  alerts: AlertEvent[];
}

export const RecentViolations: React.FC<RecentViolationsProps> = ({ alerts }) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);

  return (
    <div className="glass-panel p-5 rounded-2xl flex flex-col h-full">
      <div className="flex items-center justify-between pb-3 border-b border-slate-800">
        <div className="flex items-center space-x-2">
          <AlertOctagon className="w-4 h-4 text-rose-400" />
          <h3 className="text-sm font-bold text-slate-200">Recent Violations Log</h3>
        </div>
        <span className="text-xs font-mono-code bg-rose-500/10 text-rose-400 px-2 py-0.5 rounded border border-rose-500/20">
          {alerts.length} Logged
        </span>
      </div>

      <div className="flex-1 overflow-y-auto mt-3 space-y-2 pr-1 max-h-[300px]">
        {alerts.length === 0 ? (
          <div className="py-8 flex flex-col items-center justify-center text-slate-500 space-y-2">
            <AlertOctagon className="w-8 h-8 opacity-30" />
            <p className="text-xs">No PPE violations recorded yet</p>
          </div>
        ) : (
          alerts.map((alert) => {
            const timeStr = new Date(alert.timestamp).toLocaleTimeString();
            const formattedType = alert.violation_type.replace(/_/g, ' ');
            return (
              <div
                key={`${alert.id}-${alert.timestamp}`}
                className="p-3 rounded-xl bg-slate-900/60 border border-slate-800/80 hover:border-slate-700 flex items-center justify-between transition-all"
              >
                <div className="flex items-center space-x-3">
                  <div className="p-2 rounded-lg bg-rose-500/10 text-rose-400 border border-rose-500/20">
                    <AlertOctagon className="w-4 h-4" />
                  </div>
                  <div>
                    <div className="flex items-center space-x-2">
                      <span className="font-mono-code font-bold text-xs text-slate-200">{alert.worker_id}</span>
                      <span className="text-[10px] px-2 py-0.5 rounded bg-rose-500/20 text-rose-300 font-semibold border border-rose-500/30">
                        {formattedType}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2 mt-1 text-[11px] text-slate-400">
                      <Clock className="w-3 h-3 text-slate-500" />
                      <span>{timeStr}</span>
                      <span>•</span>
                      <span>Conf: {(alert.confidence * 100).toFixed(0)}%</span>
                    </div>
                  </div>
                </div>

                {alert.screenshot_path && (
                  <button
                    onClick={() => setSelectedImage(alert.screenshot_path!)}
                    className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-slate-200 hover:bg-slate-700 text-xs flex items-center space-x-1"
                    title="View Violation Frame Snapshot"
                  >
                    <Image className="w-4 h-4" />
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>

      {/* Image Screenshot Preview Modal */}
      {selectedImage && (
        <div
          className="fixed inset-0 z-50 bg-black/80 backdrop-blur-md flex items-center justify-center p-4"
          onClick={() => setSelectedImage(null)}
        >
          <div className="relative max-w-3xl max-h-[85vh] bg-slate-900 p-2 rounded-2xl border border-slate-700">
            <img
              src={selectedImage}
              alt="Violation Screenshot Frame"
              className="w-full h-auto rounded-xl max-h-[75vh] object-contain"
            />
            <p className="mt-2 text-center text-xs text-slate-400 font-mono-code">Click anywhere to close preview</p>
          </div>
        </div>
      )}
    </div>
  );
};
