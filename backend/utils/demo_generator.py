import os
import cv2
import numpy as np
from pathlib import Path
from backend.config import settings

def ensure_demo_video_exists():
    demo_path = settings.DEMO_VIDEO_PATH
    if demo_path.exists() and demo_path.stat().st_size > 50000:
        return str(demo_path)

    demo_path.parent.mkdir(parents=True, exist_ok=True)
    print(f"Generating demo construction video at {demo_path}...")

    # Create synthetic construction site video (640x480, 150 frames ~ 10 seconds)
    width, height = 640, 480
    fps = 15
    duration_sec = 10
    total_frames = fps * duration_sec

    fourcc = cv2.VideoWriter_fourcc(*'mp4v')
    writer = cv2.VideoWriter(str(demo_path), fourcc, fps, (width, height))

    for frame_idx in range(total_frames):
        # Create background (Industrial construction environment style: dark grey floor + scaffolding lines)
        frame = np.full((height, width, 3), (40, 45, 50), dtype=np.uint8)

        # Draw scaffolding girders in background
        cv2.line(frame, (100, 0), (100, height), (70, 75, 80), 6)
        cv2.line(frame, (540, 0), (540, height), (70, 75, 80), 6)
        cv2.line(frame, (0, 150), (width, 150), (70, 75, 80), 4)
        cv2.line(frame, (0, 350), (width, 350), (70, 75, 80), 4)

        # Add text overlay to indicate synthetic demo video
        cv2.putText(frame, "DEMO CONSTRUCTION SITE CCTV", (20, 35),
                    cv2.FONT_HERSHEY_SIMPLEX, 0.7, (200, 220, 240), 2)

        # Worker 1: Fully Compliant (Moving from left to right)
        w1_x = int(120 + (frame_idx * 2) % 360)
        w1_y = 220
        # Draw Worker 1 body
        cv2.rectangle(frame, (w1_x, w1_y), (w1_x + 50, w1_y + 120), (120, 120, 120), -1) # Body
        # Helmet (Bright Yellow)
        cv2.ellipse(frame, (w1_x + 25, w1_y - 5), (20, 12), 0, 180, 360, (0, 230, 255), -1)
        # Vest (Bright Orange hi-vis)
        cv2.rectangle(frame, (w1_x + 5, w1_y + 25), (w1_x + 45, w1_y + 75), (0, 140, 255), -1)
        # Boots (Dark brown/black)
        cv2.rectangle(frame, (w1_x + 5, w1_y + 110), (w1_x + 22, w1_y + 125), (20, 20, 20), -1)
        cv2.rectangle(frame, (w1_x + 28, w1_y + 110), (w1_x + 45, w1_y + 125), (20, 20, 20), -1)

        # Worker 2: Missing Helmet Violation (Stationary worker)
        w2_x = 420
        w2_y = 240
        # Draw Worker 2 body (Blue jacket, no helmet!)
        cv2.rectangle(frame, (w2_x, w2_y), (w2_x + 50, w2_y + 120), (160, 100, 50), -1)
        # Head (Skin tone, NO HELMET!)
        cv2.circle(frame, (w2_x + 25, w2_y - 5), 14, (140, 180, 220), -1)
        # Vest (Hi-vis lime green)
        cv2.rectangle(frame, (w2_x + 5, w2_y + 25), (w2_x + 45, w2_y + 75), (50, 220, 50), -1)
        # Boots
        cv2.rectangle(frame, (w2_x + 5, w2_y + 110), (w2_x + 22, w2_y + 125), (20, 20, 20), -1)
        cv2.rectangle(frame, (w2_x + 28, w2_y + 110), (w2_x + 45, w2_y + 125), (20, 20, 20), -1)

        writer.write(frame)

    writer.release()
    print(f"Generated demo video successfully: {demo_path}")
    return str(demo_path)
