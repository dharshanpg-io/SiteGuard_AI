import axios from 'axios';
import { SystemSettings, WorkerRecord, AlertEvent } from '../types';

const API_BASE = '/api';

export const api = {
  async getDashboardStats() {
    const res = await axios.get(`${API_BASE}/dashboard/stats`);
    return res.data;
  },

  async getViolations(params?: { limit?: number; offset?: number; violation_type?: string }) {
    const res = await axios.get(`${API_BASE}/violations`, { params });
    return res.data;
  },

  async getWorkers(): Promise<WorkerRecord[]> {
    const res = await axios.get(`${API_BASE}/workers`);
    return res.data;
  },

  async getAnalytics() {
    const res = await axios.get(`${API_BASE}/analytics`);
    return res.data;
  },

  async getSettings(): Promise<SystemSettings> {
    const res = await axios.get(`${API_BASE}/settings`);
    return res.data;
  },

  async updateSettings(settingsData: Partial<SystemSettings>) {
    const res = await axios.post(`${API_BASE}/settings`, settingsData);
    return res.data;
  },

  async startCamera(sourceType: string = 'demo', sourceUrl?: string) {
    const formData = new FormData();
    formData.append('source_type', sourceType);
    if (sourceUrl) formData.append('source_url', sourceUrl);
    const res = await axios.post(`${API_BASE}/camera/start`, formData);
    return res.data;
  },

  async stopCamera() {
    const res = await axios.post(`${API_BASE}/camera/stop`);
    return res.data;
  },

  async uploadVideo(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await axios.post(`${API_BASE}/camera/upload`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    });
    return res.data;
  }
};
