import asyncio
import json
import base64
import logging
from fastapi import APIRouter, WebSocket, WebSocketDisconnect
from backend.services.video_stream import video_manager

logger = logging.getLogger("siteguard.api.websockets")
router = APIRouter(tags=["WebSockets"])

@router.websocket("/ws/live")
async def websocket_live_stream(websocket: WebSocket):
    await websocket.accept()
    logger.info("Client connected to WebSocket live stream")
    
    # Ensure video manager is running in demo mode if not already active
    if not video_manager.is_running:
        video_manager.start()

    try:
        while True:
            # Process next frame in manager
            jpeg_bytes, telemetry = video_manager.process_next_frame()

            if jpeg_bytes is not None and telemetry:
                b64_frame = base64.b64encode(jpeg_bytes).decode("utf-8")
                payload = {
                    "type": "frame",
                    "frame": f"data:image/jpeg;base64,{b64_frame}",
                    "telemetry": telemetry
                }
                await websocket.send_text(json.dumps(payload))

            # Sleep briefly to throttle stream to ~15 FPS
            await asyncio.sleep(1.0 / 15.0)
    except WebSocketDisconnect:
        logger.info("Client disconnected from WebSocket live stream")
    except Exception as e:
        logger.error(f"WebSocket error: {e}")
        try:
            await websocket.close()
        except Exception:
            pass
