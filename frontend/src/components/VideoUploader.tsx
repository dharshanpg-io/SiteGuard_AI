import React, { useState } from 'react';
import { Upload, Video, CheckCircle2, AlertCircle } from 'lucide-react';
import { api } from '../services/api';

interface VideoUploaderProps {
  onUploadSuccess?: () => void;
}

export const VideoUploader: React.FC<VideoUploaderProps> = ({ onUploadSuccess }) => {
  const [isUploading, setIsUploading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setMessage(null);

    try {
      await api.uploadVideo(file);
      setMessage(`Successfully uploaded & switched stream to: ${file.name}`);
      if (onUploadSuccess) onUploadSuccess();
    } catch (err: any) {
      setMessage(`Upload failed: ${err.response?.data?.detail || err.message}`);
    } finally {
      setIsUploading(false);
    }
  };

  return (
    <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3">
      <div className="flex items-center space-x-2">
        <Upload className="w-4 h-4 text-cyan-400" />
        <h3 className="text-sm font-bold text-slate-200">Upload CCTV / Video File</h3>
      </div>
      <p className="text-xs text-slate-400">
        Upload MP4/AVI construction site footage to run instant PPE detection analysis.
      </p>

      <label className="flex flex-col items-center justify-center p-4 border-2 border-dashed border-slate-700/80 hover:border-amber-500/50 rounded-xl cursor-pointer bg-slate-900/40 hover:bg-slate-900/80 transition-all">
        <Video className="w-7 h-7 text-slate-400 mb-1" />
        <span className="text-xs font-semibold text-slate-300">
          {isUploading ? 'Processing & Uploading Video...' : 'Click to Browse MP4 Video File'}
        </span>
        <span className="text-[10px] text-slate-500">Supports .mp4, .avi, .mov</span>
        <input
          type="file"
          accept="video/mp4,video/avi,video/quicktime,video/x-matroska"
          onChange={handleFileChange}
          disabled={isUploading}
          className="hidden"
        />
      </label>

      {message && (
        <div className="p-2.5 rounded-lg bg-slate-900 text-xs flex items-center space-x-2 border border-slate-800 text-slate-300 font-mono-code">
          <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
          <span>{message}</span>
        </div>
      )}
    </div>
  );
};
