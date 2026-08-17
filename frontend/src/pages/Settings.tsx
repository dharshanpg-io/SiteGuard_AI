import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { SystemSettings } from '../types';
import { Settings as SettingsIcon, Save, Cpu, Sliders, ShieldCheck, CheckCircle2 } from 'lucide-react';

export const SettingsPage: React.FC = () => {
  const [settings, setSettings] = useState<SystemSettings | null>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await api.getSettings();
        setSettings(res);
      } catch (err) {
        console.error("Error loading settings:", err);
      }
    }
    load();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!settings) return;
    setIsSaving(true);
    setMessage(null);

    try {
      await api.updateSettings(settings);
      setMessage("Settings updated successfully! Vision pipeline re-synchronized.");
    } catch (err: any) {
      setMessage(`Save failed: ${err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  if (!settings) return null;

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h2 className="text-xl font-extrabold text-slate-100 font-mono-code">System & AI Engine Settings</h2>
        <p className="text-xs text-slate-400">Configure computer vision confidence thresholds, alert cooldowns, and PPE rules</p>
      </div>

      <form onSubmit={handleSave} className="space-y-6">
        {/* Detection & Thresholds Section */}
        <div className="glass-panel p-5 rounded-2xl space-y-4">
          <div className="flex items-center space-x-2 pb-3 border-b border-slate-800">
            <Sliders className="w-4 h-4 text-amber-400" />
            <h3 className="text-sm font-bold text-slate-200">Vision Detection Thresholds</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">
                YOLO Confidence Threshold: <span className="text-amber-400 font-mono-code">{(settings.confidence_threshold * 100).toFixed(0)}%</span>
              </label>
              <input
                type="range"
                min="0.1"
                max="0.9"
                step="0.05"
                value={settings.confidence_threshold}
                onChange={(e) => setSettings({ ...settings, confidence_threshold: parseFloat(e.target.value) })}
                className="w-full accent-amber-500 cursor-pointer"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Lower values detect more objects; higher values reduce false positives.
              </p>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-300 mb-2">
                Alert Cooldown Duration (seconds)
              </label>
              <input
                type="number"
                min="1"
                max="300"
                value={settings.alert_cooldown_seconds}
                onChange={(e) => setSettings({ ...settings, alert_cooldown_seconds: parseInt(e.target.value) || 10 })}
                className="w-full bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-200 font-mono-code focus:outline-none focus:border-amber-500"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Minimum wait time before triggering a duplicate violation event for the same worker ID.
              </p>
            </div>
          </div>
        </div>

        {/* Required PPE Checks Section */}
        <div className="glass-panel p-5 rounded-2xl space-y-4">
          <div className="flex items-center space-x-2 pb-3 border-b border-slate-800">
            <ShieldCheck className="w-4 h-4 text-emerald-400" />
            <h3 className="text-sm font-bold text-slate-200">Required Construction PPE Criteria</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900 border border-slate-800 cursor-pointer hover:border-slate-700 transition-all">
              <span className="text-xs font-semibold text-slate-300">Require Hard Hat / Helmet</span>
              <input
                type="checkbox"
                checked={settings.required_helmet}
                onChange={(e) => setSettings({ ...settings, required_helmet: e.target.checked })}
                className="w-4 h-4 rounded accent-emerald-500"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900 border border-slate-800 cursor-pointer hover:border-slate-700 transition-all">
              <span className="text-xs font-semibold text-slate-300">Require Safety Vest</span>
              <input
                type="checkbox"
                checked={settings.required_vest}
                onChange={(e) => setSettings({ ...settings, required_vest: e.target.checked })}
                className="w-4 h-4 rounded accent-emerald-500"
              />
            </label>

            <label className="flex items-center justify-between p-3.5 rounded-xl bg-slate-900 border border-slate-800 cursor-pointer hover:border-slate-700 transition-all">
              <span className="text-xs font-semibold text-slate-300">Require Safety Boots</span>
              <input
                type="checkbox"
                checked={settings.required_boots}
                onChange={(e) => setSettings({ ...settings, required_boots: e.target.checked })}
                className="w-4 h-4 rounded accent-emerald-500"
              />
            </label>
          </div>
        </div>

        {/* Model Configuration Section */}
        <div className="glass-panel p-5 rounded-2xl space-y-4">
          <div className="flex items-center space-x-2 pb-3 border-b border-slate-800">
            <Cpu className="w-4 h-4 text-cyan-400" />
            <h3 className="text-sm font-bold text-slate-200">Custom YOLO Model Weights Location</h3>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 mb-2">
              Model Path (relative or absolute)
            </label>
            <input
              type="text"
              value={settings.model_path}
              onChange={(e) => setSettings({ ...settings, model_path: e.target.value })}
              className="w-full bg-slate-900 border border-slate-700/80 rounded-xl px-3 py-2 text-xs text-slate-200 font-mono-code focus:outline-none focus:border-amber-500"
            />
            <p className="text-[11px] text-slate-500 mt-1">
              Place fine-tuned YOLO weights at <code className="text-amber-400">models/best.pt</code>.
            </p>
          </div>
        </div>

        {message && (
          <div className="p-3 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-emerald-300 text-xs flex items-center space-x-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            <span>{message}</span>
          </div>
        )}

        <button
          type="submit"
          disabled={isSaving}
          className="px-6 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center space-x-2 shadow-lg shadow-amber-500/20 transition-all"
        >
          <Save className="w-4 h-4" />
          <span>{isSaving ? 'Saving Changes...' : 'Save Settings'}</span>
        </button>
      </form>
    </div>
  );
};
