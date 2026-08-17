import React from 'react';
import { TelemetryData } from '../types';
import { StatCard } from '../components/StatCard';
import { LiveFeed } from '../components/LiveFeed';
import { CurrentStatusPanel } from '../components/CurrentStatusPanel';
import { RecentViolations } from '../components/RecentViolations';
import { VideoUploader } from '../components/VideoUploader';
import { Users, CheckCircle, AlertOctagon, Activity, HardHat, Vest, Footprints } from 'lucide-react';

interface DashboardProps {
  telemetry: TelemetryData | null;
  frameSrc: string | null;
}

export const Dashboard: React.FC<DashboardProps> = ({ telemetry, frameSrc }) => {
  const stats = telemetry?.stats || {
    total_workers: 2,
    compliant_workers: 1,
    violating_workers: 1,
    compliance_pct: 50.0,
    helmet_violations: 1,
    vest_violations: 0,
    boot_violations: 0
  };

  const workers = telemetry?.workers || [];
  const alerts = telemetry?.alerts || [];
  const sourceType = telemetry?.source_type || 'demo';

  return (
    <div className="space-y-6">
      {/* Top Stat Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          title="Workers Detected"
          value={stats.total_workers}
          subtitle="Currently active in frame"
          icon={Users}
          colorScheme="cyan"
        />
        <StatCard
          title="PPE Compliant"
          value={stats.compliant_workers}
          subtitle="Full safety compliance"
          icon={CheckCircle}
          colorScheme="emerald"
        />
        <StatCard
          title="Active Violations"
          value={stats.violating_workers}
          subtitle="Workers missing PPE"
          icon={AlertOctagon}
          colorScheme="rose"
        />
        <StatCard
          title="Safety Compliance %"
          value={`${stats.compliance_pct}%`}
          subtitle="Target compliance > 95%"
          icon={Activity}
          colorScheme={stats.compliance_pct >= 90 ? 'emerald' : stats.compliance_pct >= 70 ? 'amber' : 'rose'}
          trend={stats.compliance_pct >= 90 ? 'HEALTHY' : 'WARNING'}
        />
      </div>

      {/* Main Grid: Live Video Feed (Left) & Current Status Panel (Right) */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <LiveFeed
            frameSrc={frameSrc}
            sourceType={sourceType}
            isStreaming={true}
            totalWorkers={stats.total_workers}
          />
        </div>
        <div className="lg:col-span-1">
          <CurrentStatusPanel workers={workers} />
        </div>
      </div>

      {/* Bottom Grid: Recent Violation Log & Video Uploader */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <RecentViolations alerts={alerts} />
        </div>
        <div className="lg:col-span-1">
          <VideoUploader />
        </div>
      </div>
    </div>
  );
};
