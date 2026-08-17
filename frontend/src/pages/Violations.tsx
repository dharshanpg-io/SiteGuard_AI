import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { AlertEvent } from '../types';
import { AlertOctagon, Search, Filter, Calendar, Image, RefreshCw } from 'lucide-react';

export const Violations: React.FC = () => {
  const [violations, setViolations] = useState<AlertEvent[]>([]);
  const [total, setTotal] = useState<number>(0);
  const [filterType, setFilterType] = useState<string>('');
  const [searchWorker, setSearchWorker] = useState<string>('');
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true);

  const fetchViolations = async () => {
    setLoading(true);
    try {
      const data = await api.getViolations({ limit: 100, violation_type: filterType || undefined });
      setViolations(data.items || []);
      setTotal(data.total || 0);
    } catch (err) {
      console.error("Error fetching violations:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchViolations();
  }, [filterType]);

  const filteredItems = violations.filter(v => 
    searchWorker ? v.worker_id.toLowerCase().includes(searchWorker.toLowerCase()) : true
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-slate-100 font-mono-code">PPE Violation Audit History</h2>
          <p className="text-xs text-slate-400">Searchable repository of recorded safety violation events</p>
        </div>
        <button
          onClick={fetchViolations}
          className="px-3.5 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center space-x-2 border border-slate-700"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
          <span>Refresh Records</span>
        </button>
      </div>

      {/* Filter & Search Bar */}
      <div className="glass-panel p-4 rounded-2xl flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center space-x-3 flex-1 max-w-md">
          <div className="relative w-full">
            <Search className="w-4 h-4 text-slate-500 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search by Worker ID (e.g. Worker #1)..."
              value={searchWorker}
              onChange={(e) => setSearchWorker(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700/80 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>

        <div className="flex items-center space-x-3">
          <Filter className="w-4 h-4 text-slate-400" />
          <select
            value={filterType}
            onChange={(e) => setFilterType(e.target.value)}
            className="bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-amber-500"
          >
            <option value="">All Violation Types</option>
            <option value="MISSING_HELMET">Missing Helmet</option>
            <option value="MISSING_VEST">Missing Vest</option>
            <option value="MISSING_BOOTS">Missing Boots</option>
            <option value="MULTIPLE_VIOLATIONS">Multiple Violations</option>
          </select>
        </div>
      </div>

      {/* Audit Table */}
      <div className="glass-panel rounded-2xl overflow-hidden border border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-900/80 border-b border-slate-800 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                <th className="py-3.5 px-4">Event ID</th>
                <th className="py-3.5 px-4">Timestamp</th>
                <th className="py-3.5 px-4">Worker ID</th>
                <th className="py-3.5 px-4">Camera Source</th>
                <th className="py-3.5 px-4">Violation Type</th>
                <th className="py-3.5 px-4">Confidence</th>
                <th className="py-3.5 px-4 text-right">Frame Snapshot</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 text-xs">
              {filteredItems.length === 0 ? (
                <tr>
                  <td colSpan={7} className="py-8 text-center text-slate-500 font-medium">
                    No violation records match your filter criteria
                  </td>
                </tr>
              ) : (
                filteredItems.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/40 transition-all">
                    <td className="py-3 px-4 font-mono-code font-bold text-slate-300">#{item.id}</td>
                    <td className="py-3 px-4 text-slate-400 font-mono-code">
                      {new Date(item.timestamp).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 font-mono-code font-bold text-amber-400">{item.worker_id}</td>
                    <td className="py-3 px-4 text-slate-400 font-mono-code">CAM-01</td>
                    <td className="py-3 px-4">
                      <span className="px-2.5 py-1 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[10px] font-bold uppercase">
                        {item.violation_type.replace(/_/g, ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono-code text-slate-300">
                      {(item.confidence * 100).toFixed(0)}%
                    </td>
                    <td className="py-3 px-4 text-right">
                      {item.screenshot_path ? (
                        <button
                          onClick={() => setSelectedImage(item.screenshot_path!)}
                          className="px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs inline-flex items-center space-x-1 border border-slate-700"
                        >
                          <Image className="w-3.5 h-3.5" />
                          <span>View</span>
                        </button>
                      ) : (
                        <span className="text-slate-600">N/A</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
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
