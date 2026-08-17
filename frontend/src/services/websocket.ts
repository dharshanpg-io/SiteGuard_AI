import { TelemetryData } from '../types';

type MessageCallback = (data: { frame: string; telemetry: TelemetryData }) => void;

export class LiveStreamClient {
  private socket: WebSocket | null = null;
  private url: string;
  private onMessageCallback: MessageCallback | null = null;
  private isConnecting: boolean = false;
  private reconnectTimer: any = null;

  constructor() {
    const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
    const host = window.location.host;
    this.url = `${protocol}//${host}/ws/live`;
  }

  public connect(onMessage: MessageCallback) {
    this.onMessageCallback = onMessage;
    this._initSocket();
  }

  private _initSocket() {
    if (this.socket && (this.socket.readyState === WebSocket.OPEN || this.socket.readyState === WebSocket.CONNECTING)) {
      return;
    }

    this.isConnecting = true;
    this.socket = new WebSocket(this.url);

    this.socket.onopen = () => {
      this.isConnecting = false;
      console.log("WebSocket stream connected successfully.");
    };

    this.socket.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data);
        if (payload.type === 'frame' && this.onMessageCallback) {
          this.onMessageCallback({
            frame: payload.frame,
            telemetry: payload.telemetry
          });
        }
      } catch (err) {
        console.error("Error parsing WebSocket payload:", err);
      }
    };

    this.socket.onclose = () => {
      this.isConnecting = false;
      console.warn("WebSocket stream disconnected. Reconnecting in 3s...");
      this.reconnectTimer = setTimeout(() => this._initSocket(), 3000);
    };

    this.socket.onerror = (err) => {
      console.error("WebSocket error:", err);
      this.socket?.close();
    };
  }

  public disconnect() {
    if (this.reconnectTimer) clearTimeout(this.reconnectTimer);
    if (this.socket) {
      this.socket.close();
      this.socket = null;
    }
  }
}

export const liveStreamClient = new LiveStreamClient();
