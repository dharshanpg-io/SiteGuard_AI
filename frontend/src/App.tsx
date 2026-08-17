import React, { useState, useEffect } from 'react';
import { TelemetryData, AlertEvent } from './types';
import { liveStreamClient } from './services/websocket';
import { Navbar } from './components/Navbar';
import { Sidebar } from './components/Sidebar';
import { AlertBanner } from './components/AlertBanner';
import { Dashboard } from './pages/Dashboard';
import { LiveMonitoring } from './pages/LiveMonitoring';
import { Violations } from './pages/Violations';
import { Workers } from './pages/Workers';
import { Analytics } from './pages/Analytics';
import { SettingsPage } from './pages/Settings';

export const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [telemetry, setTelemetry] = useState<TelemetryData | null>(null);
  const [frameSrc, setFrameSrc] = useState<string | null>(null);
  const [activeAlert, setActiveAlert] = useState<AlertEvent | null>(null);
  const [alertQueue, setAlertQueue] = useState<AlertEvent[]>([]);

  useEffect(() => {
    // Connect WebSockets Live Stream
    liveStreamClient.connect(({ frame, telemetry }) => {
      setFrameSrc(frame);
      setTelemetry(telemetry);

      // Check if new alerts triggered
      if (telemetry.alerts && telemetry.alerts.length > 0) {
        const latestAlert = telemetry.alerts[telemetry.alerts.length - 1];
        setActiveAlert(latestAlert);
      }
    });

    return () => {
      liveStreamClient.disconnect();
    };
  }, []);

  const isCustomModel = telemetry?.is_custom_model ?? false;
  const modelName = telemetry?.model_name ?? 'yolov8n.pt (fallback)';
  const sourceType = telemetry?.source_type ?? 'demo';
  const activeViolationsCount = telemetry?.stats?.violating_workers ?? 0;

  return (
    <div className="min-h-screen flex flex-col bg-slate-950 text-slate-100">
      <Navbar
        isCustomModel={isCustomModel}
        modelName={modelName}
        sourceType={sourceType}
      />

      <div className="flex-1 flex overflow-hidden">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          activeViolationsCount={activeViolationsCount}
        />

        <main className="flex-1 p-6 overflow-y-auto">
          {activeTab === 'dashboard' && <Dashboard telemetry={telemetry} frameSrc={frameSrc} />}
          {activeTab === 'live' && <LiveMonitoring telemetry={telemetry} frameSrc={frameSrc} />}
          {activeTab === 'violations' && <Violations />}
          {activeTab === 'workers' && <Workers />}
          {activeTab === 'analytics' && <Analytics />}
          {activeTab === 'settings' && <SettingsPage />}
        </main>
      </div>

      <AlertBanner
        alert={activeAlert}
        onDismiss={() => setActiveAlert(null)}
      />
    </div>
  );
};
