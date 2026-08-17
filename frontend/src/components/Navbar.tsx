import React, { useState, useEffect } from 'react';
import { ShieldAlert, Activity, Cpu, Camera, CheckCircle2, AlertTriangle } from 'lucide-react';

interface NavbarProps {
  isCustomModel: boolean;
  modelName: string;
  sourceType: string;
}

export const Navbar: React.FC<NavbarProps> = ({ isCustomModel, modelName, sourceType }) => {
  const [time, setTime] = useState<string>('');

  useEffect(() => {
    const update = () => setTime(new Date().toLocaleTimeString());
    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <header className="h-16 border-b border-slate-800 bg-slate-900/80 backdrop-blur-md px-6 flex items-center justify-between sticky top-0 z-40">
      {/* Brand & Subtitle */}
      <div className="flex items-center space-x-4">
        <div className="bg-gradient-to-tr from-amber-600 to-amber-400 p-2.5 rounded-xl shadow-lg shadow-amber-500/20">
          <ShieldAlert className="w-6 h-6 text-slate-950 font-bold" />
        </div>
        <div>
          <div className="flex items-center space-x-2">
            <h1 className="text-lg font-bold tracking-tight text-slate-100 font-mono-code">SiteGuard AI</h1>
            <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 text-amber-400 border border-amber-500/30 font-semibold uppercase tracking-wider">
              v1.0 MVP
            </span>
          </div>
          <p className="text-xs text-slate-400">Construction Safety & PPE Compliance Intelligence</p>
        </div>
      </div>

      {/* System Status Indicators */}
      <div className="flex items-center space-x-6">
        {/* Model Status Pill */}
        <div className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-slate-800/70 border border-slate-700/60 text-xs">
          <Cpu className={`w-4 h-4 ${isCustomModel ? 'text-emerald-400' : 'text-amber-400'}`} />
          <span className="text-slate-400">Model:</span>
          <span className="font-mono-code font-semibold text-slate-200">{modelName}</span>
          {!isCustomModel && (
            <span title="Demo Heuristic PPE Mode Active" className="flex items-center text-[10px] bg-amber-400/20 text-amber-300 px-1.5 py-0.5 rounded font-semibold ml-1">
              DEMO MODE
            </span>
          )}
        </div>

        {/* Source Stream Pill */}
        <div className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-slate-800/70 border border-slate-700/60 text-xs">
          <Camera className="w-4 h-4 text-cyan-400" />
          <span className="text-slate-400">Feed:</span>
          <span className="font-mono-code uppercase font-semibold text-cyan-300">{sourceType}</span>
        </div>

        {/* Live Pulse Indicator */}
        <div className="flex items-center space-x-2 px-3 py-1.5 rounded-lg bg-emerald-950/40 border border-emerald-500/30 text-xs text-emerald-400">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
          </span>
          <span className="font-semibold tracking-wider uppercase text-[11px]">System Active</span>
        </div>

        {/* Clock */}
        <div className="font-mono-code text-xs text-slate-400 bg-slate-950 px-3 py-1.5 rounded-lg border border-slate-800">
          {time}
        </div>
      </div>
    </header>
  );
};
