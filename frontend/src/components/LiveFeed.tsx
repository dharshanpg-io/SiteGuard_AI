import React, { useState } from 'react';
import { Play, Square, Maximize2, ShieldAlert, Video } from 'lucide-react';
import { api } from '../services/api';

interface LiveFeedProps {
  frameSrc: string | null;
  sourceType: string;
  isStreaming: boolean;
  totalWorkers: number;
}

export const LiveFeed: React.FC<LiveFeedProps> = ({
  frameSrc,
  sourceType,
  isStreaming,
  totalWorkers
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  const toggleStream = async () => {
    if (isStreaming) {
      await api.stopCamera();
    } else {
      await api.startCamera(sourceType);
    }
  };

  return (
    <div className={`relative rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 flex flex-col justify-between ${isFullscreen ? 'fixed inset-4 z-50 bg-slate-950 shadow-2xl' : 'h-[440px]'}`}>
      {/* Overlay Stream Header */}
      <div className="absolute top-3 left-3 right-3 z-20 flex items-center justify-between pointer-events-none">
        <div className="flex items-center space-x-2 bg-slate-900/80 backdrop-blur-md border border-slate-700/60 px-3 py-1.5 rounded-lg text-xs pointer-events-auto">
          <span className="relative flex h-2 w-2">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
          </span>
          <span className="font-mono-code font-bold uppercase text-slate-200">LIVE CCTV FEED</span>
          <span className="text-slate-500">|</span>
          <span className="text-slate-400 uppercase text-[11px] font-semibold">{sourceType}</span>
        </div>

        <div className="flex items-center space-x-2 bg-slate-900/80 backdrop-blur-md border border-slate-700/60 px-3 py-1.5 rounded-lg text-xs pointer-events-auto">
          <span className="text-slate-400">Workers In Frame:</span>
          <span className="font-mono-code font-bold text-amber-400">{totalWorkers}</span>
        </div>
      </div>

      {/* Main Video Viewport */}
      <div className="relative w-full h-full flex items-center justify-center bg-slate-950">
        {frameSrc ? (
          <img
            src={frameSrc}
            alt="Live Construction Site Stream"
            className="w-full h-full object-contain"
          />
        ) : (
          <div className="flex flex-col items-center justify-center space-y-3 text-slate-500">
            <Video className="w-12 h-12 stroke-[1.5] animate-pulse" />
            <p className="text-sm font-medium">Connecting to live vision pipeline...</p>
          </div>
        )}
      </div>

      {/* Control Bar Overlay */}
      <div className="absolute bottom-3 left-3 right-3 z-20 flex items-center justify-between bg-slate-900/85 backdrop-blur-md border border-slate-700/60 px-4 py-2 rounded-xl">
        <div className="flex items-center space-x-3">
          <button
            onClick={toggleStream}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-2 transition-all ${
              isStreaming
                ? 'bg-rose-500/20 text-rose-300 border border-rose-500/40 hover:bg-rose-500/30'
                : 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 hover:bg-emerald-500/30'
            }`}
          >
            {isStreaming ? (
              <>
                <Square className="w-3.5 h-3.5 fill-current" />
                <span>Pause Feed</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5 fill-current" />
                <span>Start Stream</span>
              </>
            )}
          </button>

          <span className="text-xs text-slate-400 font-mono-code">15 FPS • 640x480</span>
        </div>

        <button
          onClick={() => setIsFullscreen(!isFullscreen)}
          className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-slate-100 hover:bg-slate-700 transition-all text-xs flex items-center space-x-1"
        >
          <Maximize2 className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
