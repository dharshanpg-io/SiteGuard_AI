import React from 'react';
import { TelemetryData } from '../types';
import { LiveFeed } from '../components/LiveFeed';
import { CurrentStatusPanel } from '../components/CurrentStatusPanel';

interface LiveMonitoringProps {
  telemetry: TelemetryData | null;
  frameSrc: string | null;
}

export const LiveMonitoring: React.FC<LiveMonitoringProps> = ({ telemetry, frameSrc }) => {
  const workers = telemetry?.workers || [];
  const sourceType = telemetry?.source_type || 'demo';
  const totalWorkers = telemetry?.stats?.total_workers || 0;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-extrabold text-slate-100 font-mono-code">Full-Screen CCTV Monitoring Grid</h2>
          <p className="text-xs text-slate-400">High-resolution live computer vision detection stream</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3">
          <LiveFeed
            frameSrc={frameSrc}
            sourceType={sourceType}
            isStreaming={true}
            totalWorkers={totalWorkers}
          />
        </div>
        <div className="lg:col-span-1">
          <CurrentStatusPanel workers={workers} />
        </div>
      </div>
    </div>
  );
};
