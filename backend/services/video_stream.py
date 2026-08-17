import cv2
import time
import asyncio
import logging
import base64
import numpy as np
import datetime
from pathlib import Path
from backend.config import settings
from backend.vision.detector import YOLODetector
from backend.vision.tracker import CentroidTracker
from backend.vision.association import WorkerPPEAssociation
from backend.vision.compliance_engine import ComplianceEngine
from backend.database.db import SessionLocal
from backend.database import crud
from backend.utils.demo_generator import ensure_demo_video_exists

logger = logging.getLogger("siteguard.services.video_stream")

class VideoStreamManager:
    def __init__(self):
        self.is_running = False
        self.cap = None
        self.source_type = "demo" # "webcam", "file", "rtsp", "demo"
        self.source_url = None
        
        self.detector = YOLODetector()
        self.tracker = CentroidTracker()
        self.compliance_engine = ComplianceEngine()
        
        self.latest_frame_jpeg = None
        self.latest_telemetry = {}
        self.listeners = set()

        # Reload settings from DB initially
        self._sync_settings()

    def _sync_settings(self):
        try:
            db = SessionLocal()
            s = crud.get_settings(db)
            self.compliance_engine.update_settings(
                cooldown_seconds=s.alert_cooldown_seconds,
                req_helmet=s.required_helmet,
                req_vest=s.required_vest,
                req_boots=s.required_boots
            )
            self.detector.conf_threshold = s.confidence_threshold
            db.close()
        except Exception as e:
            logger.error(f"Error syncing settings: {e}")

    def set_source(self, source_type: str, source_url: str = None):
        self.stop()
        self.source_type = source_type
        if source_url:
            p = Path(source_url)
            self.source_url = str(p.resolve()) if p.exists() else source_url
        else:
            self.source_url = None
        # Reset tracker state for clean worker assignment in new video stream
        self.tracker = CentroidTracker()

    def start(self):
        if self.is_running and self.cap is not None and self.cap.isOpened():
            return
        self.is_running = True
        
        # Initialize video cap based on source
        if self.source_type == "webcam":
            cam_idx = 0
            if self.source_url and str(self.source_url).isdigit():
                cam_idx = int(self.source_url)
            self.cap = cv2.VideoCapture(cam_idx)
        elif self.source_type == "file":
            if self.source_url and Path(self.source_url).exists():
                file_path = str(Path(self.source_url).resolve())
                self.cap = cv2.VideoCapture(file_path)
                if not self.cap.isOpened():
                    logger.warning(f"Could not open uploaded file at {file_path}, falling back to demo video.")
                    demo_file = ensure_demo_video_exists()
                    self.cap = cv2.VideoCapture(demo_file)
            else:
                demo_file = ensure_demo_video_exists()
                self.cap = cv2.VideoCapture(demo_file)
        elif self.source_type == "rtsp":
            self.cap = cv2.VideoCapture(self.source_url)
        else: # "demo"
            demo_file = ensure_demo_video_exists()
            self.cap = cv2.VideoCapture(demo_file)

        logger.info(f"Started Video Stream Manager with source_type={self.source_type}, source_url={self.source_url}")

    def stop(self):
        self.is_running = False
        if self.cap is not None:
            self.cap.release()
            self.cap = None
        logger.info("Stopped Video Stream Manager")

    def process_next_frame(self):
        if not self.is_running:
            return None, {}

        if self.cap is None or not self.cap.isOpened():
            # Try to start / reopen capture if active
            self.start()
            if self.cap is None or not self.cap.isOpened():
                return None, {}

        ret, frame = self.cap.read()
        if not ret or frame is None:
            if self.source_type in ["demo", "file"]:
                self.cap.set(cv2.CAP_PROP_POS_FRAMES, 0)
                ret, frame = self.cap.read()
                if not ret or frame is None:
                    return None, {}
            else:
                return None, {}

        h, w = frame.shape[:2]

        # 1. Run YOLO Object Detection
        detections = self.detector.detect(frame)
        person_detections = [d for d in detections if d.class_name == "person"]
        ppe_detections = [d for d in detections if d.class_name in ["helmet", "safety_vest", "safety_boot"]]

        # 2. Multi-Object Tracking for Workers
        person_rects = [d.bbox for d in person_detections]
        tracked_workers = self.tracker.update(person_rects)

        # 3. Associate PPE with Tracked Workers
        worker_ppe_map = WorkerPPEAssociation.associate(tracked_workers, ppe_detections)

        # 4. Evaluate Compliance & DB Updates
        db = SessionLocal()
        
        workers_status_list = []
        total_workers = len(tracked_workers)
        compliant_count = 0
        violating_count = 0

        helmet_violations_count = 0
        vest_violations_count = 0
        boot_violations_count = 0

        new_alerts = []

        annotated_frame = frame.copy()

        for worker_id, info in worker_ppe_map.items():
            w_bbox = info["bbox"]
            is_compliant, violation_type, should_alert = self.compliance_engine.evaluate_worker(worker_id, info)

            if is_compliant:
                compliant_count += 1
                box_color = (0, 220, 0) # Green box
                status_text = "COMPLIANT"
            else:
                violating_count += 1
                box_color = (0, 0, 255) # Red box
                status_text = f"VIOLATION ({violation_type.replace('_', ' ')})"

                if not info["helmet"]:
                    helmet_violations_count += 1
                if not info["vest"]:
                    vest_violations_count += 1
                if not info["boots"]:
                    boot_violations_count += 1

                # If cooldown timer allows alert, store violation event & screenshot
                if should_alert:
                    # Save screenshot snippet
                    timestamp_str = datetime.datetime.now().strftime("%Y%m%d_%H%M%S_%f")
                    screenshot_name = f"violation_{worker_id.replace(' #', '_')}_{timestamp_str}.jpg"
                    screenshot_path = settings.VIOLATION_DIR / screenshot_name

                    # Draw crop snippet or save full frame
                    cv2.imwrite(str(screenshot_path), frame)
                    rel_screenshot_path = f"/static/violations/{screenshot_name}"

                    event = crud.create_violation_event(
                        db=db,
                        worker_id=worker_id,
                        violation_type=violation_type,
                        confidence=0.88,
                        screenshot_path=rel_screenshot_path,
                        camera_id="CAM-01"
                    )

                    new_alerts.append({
                        "id": event.id,
                        "worker_id": worker_id,
                        "violation_type": violation_type,
                        "timestamp": event.timestamp.isoformat(),
                        "confidence": 0.88,
                        "screenshot_path": rel_screenshot_path
                    })

            # Update database worker status
            crud.upsert_worker(
                db=db,
                tracking_code=worker_id,
                helmet=info["helmet"],
                vest=info["vest"],
                boots=info["boots"],
                is_compliant=is_compliant
            )

            # Draw bounding box and badges on frame
            x1, y1, x2, y2 = w_bbox
            cv2.rectangle(annotated_frame, (x1, y1), (x2, y2), box_color, 2)
            
            # Label banner above worker
            label = f"{worker_id}: {status_text}"
            (tw, th), _ = cv2.getTextSize(label, cv2.FONT_HERSHEY_SIMPLEX, 0.5, 2)
            cv2.rectangle(annotated_frame, (x1, max(0, y1 - 25)), (x1 + tw + 10, y1), box_color, -1)
            cv2.putText(annotated_frame, label, (x1 + 5, max(15, y1 - 8)), cv2.FONT_HERSHEY_SIMPLEX, 0.5, (255, 255, 255), 1)

            # Sub-badges for individual PPE items
            badge_y = y1 + 18
            for item_name, has_item in [("H", info["helmet"]), ("V", info["vest"]), ("B", info["boots"])]:
                b_color = (0, 200, 0) if has_item else (0, 0, 220)
                cv2.circle(annotated_frame, (x1 + 12, badge_y), 8, b_color, -1)
                cv2.putText(annotated_frame, item_name, (x1 + 7, badge_y + 4), cv2.FONT_HERSHEY_SIMPLEX, 0.35, (255, 255, 255), 1)
                badge_y += 20

            workers_status_list.append({
                "worker_id": worker_id,
                "bbox": w_bbox,
                "helmet": info["helmet"],
                "vest": info["vest"],
                "boots": info["boots"],
                "status": status_text,
                "is_compliant": is_compliant
            })

        db.close()

        # Compliance rate %
        compliance_pct = round((compliant_count / max(1, total_workers)) * 100, 1) if total_workers > 0 else 100.0

        telemetry = {
            "timestamp": datetime.datetime.now().isoformat(),
            "source_type": self.source_type,
            "is_custom_model": self.detector.is_custom_model,
            "model_name": self.detector.model_name,
            "stats": {
                "total_workers": total_workers,
                "compliant_workers": compliant_count,
                "violating_workers": violating_count,
                "compliance_pct": compliance_pct,
                "helmet_violations": helmet_violations_count,
                "vest_violations": vest_violations_count,
                "boot_violations": boot_violations_count
            },
            "workers": workers_status_list,
            "alerts": new_alerts
        }

        # Encode frame to JPEG
        _, jpeg_buf = cv2.imencode('.jpg', annotated_frame, [int(cv2.IMWRITE_JPEG_QUALITY), 80])
        self.latest_frame_jpeg = jpeg_buf.tobytes()
        self.latest_telemetry = telemetry

        return self.latest_frame_jpeg, telemetry

video_manager = VideoStreamManager()
