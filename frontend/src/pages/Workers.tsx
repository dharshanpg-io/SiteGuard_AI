import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { WorkerRecord } from '../types';
import { Users, CheckCircle, AlertTriangle, Clock, RefreshCw } from 'lucide-react';

export const Workers: React.FC = () => {
  const [workers, setWorkers] = useState<WorkerRecord[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchWorkers = async () => {
    setLoading(true);
    try {
      const data = await api.getWorkers();
      setWorkers(data || []);
    } catch (err) {
      console.error("Error fetching workers:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWorkers();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-slate-100 font-mono-code">Tracked Site Worker Roster</h2>
          <p className="text-xs text-slate-400">Anonymous tracking ID compliance roster & history</p>
        </div>
        <button
          onClick={fetchWorkers}
          className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center space-x-2 border border-slate-700"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Roster</span>
        </button>
      </div>

      <div className="glass-panel rounded-2xl overflow-hidden border border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/80 border-b border-slate-800 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3.5 px-4">Tracking Code</th>
                <th className="py-3.5 px-4">Current Status</th>
                <th className="py-3.5 px-4">Helmet</th>
                <th className="py-3.5 px-4">Safety Vest</th>
                <th className="py-3.5 px-4">Safety Boots</th>
                <th className="py-3.5 px-4">Total Violations</th>
                <th className="py-3.5 px-4">First Detected</th>
                <th className="py-3.5 px-4 text-right">Last Active</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {workers.length === 0 ? (
                <tr>
                  <td colSpan={8} className="py-8 text-center text-slate-500 font-medium">
                    No tracked workers registered in database
                  </td>
                </tr>
              ) : (
                workers.map((w) => (
                  <tr key={w.id} className="hover:bg-slate-800/40 transition-all">
                    <td className="py-3.5 px-4 font-mono-code font-bold text-slate-200 flex items-center space-x-2">
                      <span>{w.tracking_code}</span>
                      {w.is_active_in_frame && (
                        <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" title="Active in current frame" />
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                          w.current_status === 'COMPLIANT'
                            ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                            : 'bg-rose-500/20 text-rose-300 border-rose-500/30'
                        }`}
                      >
                        {w.current_status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4">
                      {w.helmet_status ? (
                        <span className="text-emerald-400 font-bold">✓ YES</span>
                      ) : (
                        <span className="text-rose-400 font-bold">✕ NO</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      {w.vest_status ? (
                        <span className="text-emerald-400 font-bold">✓ YES</span>
                      ) : (
                        <span className="text-rose-400 font-bold">✕ NO</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4">
                      {w.boots_status ? (
                        <span className="text-emerald-400 font-bold">✓ YES</span>
                      ) : (
                        <span className="text-rose-400 font-bold">✕ NO</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 font-mono-code text-slate-300">{w.total_violations}</td>
                    <td className="py-3.5 px-4 text-slate-400 font-mono-code">
                      {w.first_seen ? new Date(w.first_seen).toLocaleTimeString() : 'N/A'}
                    </td>
                    <td className="py-3.5 px-4 text-right text-slate-400 font-mono-code">
                      {w.last_seen ? new Date(w.last_seen).toLocaleTimeString() : 'N/A'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
