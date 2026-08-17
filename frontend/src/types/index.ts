export interface WorkerStatus {
  worker_id: string;
  bbox: number[];
  helmet: boolean;
  vest: boolean;
  boots: boolean;
  status: string;
  is_compliant: boolean;
}

export interface TelemetryStats {
  total_workers: number;
  compliant_workers: number;
  violating_workers: number;
  compliance_pct: number;
  helmet_violations: number;
  vest_violations: number;
  boot_violations: number;
}

export interface AlertEvent {
  id: number;
  worker_id: string;
  violation_type: string;
  timestamp: string;
  confidence: number;
  screenshot_path?: string;
}

export interface TelemetryData {
  timestamp: string;
  source_type: string;
  is_custom_model: boolean;
  model_name: string;
  stats: TelemetryStats;
  workers: WorkerStatus[];
  alerts: AlertEvent[];
}

export interface WorkerRecord {
  id: number;
  tracking_code: string;
  first_seen: string;
  last_seen: string;
  current_status: string;
  helmet_status: boolean;
  vest_status: boolean;
  boots_status: boolean;
  total_violations: number;
  is_active_in_frame?: boolean;
}

export interface SystemSettings {
  confidence_threshold: number;
  alert_cooldown_seconds: number;
  required_helmet: boolean;
  required_vest: boolean;
  required_boots: boolean;
  model_path: string;
  detection_fps: number;
  active_camera_id: string;
  is_custom_model_loaded: boolean;
  loaded_model_name: string;
}
