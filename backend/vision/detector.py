import os
import logging
import numpy as np
from pathlib import Path
from backend.config import settings

logger = logging.getLogger("siteguard.vision.detector")

class Detection:
    def __init__(self, bbox, class_name, confidence, class_id=0, track_id=None):
        self.bbox = bbox # [x1, y1, x2, y2]
        self.class_name = class_name
        self.confidence = float(confidence)
        self.class_id = int(class_id)
        self.track_id = track_id

class YOLODetector:
    def __init__(self, model_path: str = None, conf_threshold: float = 0.45):
        self.conf_threshold = conf_threshold
        self.is_custom_model = False
        self.model = None
        self.model_name = "fallback"

        target_path = Path(model_path) if model_path else settings.MODEL_PATH
        
        # Attempt loading custom model
        try:
            from ultralytics import YOLO
            if target_path.exists() and target_path.stat().st_size > 0:
                logger.info(f"Loading custom PPE model from {target_path}")
                self.model = YOLO(str(target_path))
                self.is_custom_model = True
                self.model_name = target_path.name
            else:
                logger.info(f"Custom model not found at {target_path}. Falling back to standard YOLO model {settings.FALLBACK_MODEL}")
                self.model = YOLO(settings.FALLBACK_MODEL)
                self.is_custom_model = False
                self.model_name = settings.FALLBACK_MODEL
        except Exception as e:
            logger.warning(f"Could not initialize Ultralytics YOLO model directly ({e}). Using Heuristic Fallback Mode.")
            self.model = None

    def detect(self, frame):
        """
        Runs object detection on frame (numpy image BGR).
        Returns list of Detection objects.
        """
        if frame is None or frame.size == 0:
            return []

        height, width = frame.shape[:2]
        detections = []

        if self.model is not None:
            try:
                # Run inference
                results = self.model(frame, conf=self.conf_threshold, verbose=False)
                for res in results:
                    boxes = res.boxes
                    for box in boxes:
                        xyxy = box.xyxy[0].cpu().numpy().tolist()
                        conf = float(box.conf[0].cpu().numpy())
                        cls_id = int(box.cls[0].cpu().numpy())
                        cls_name = self.model.names.get(cls_id, str(cls_id))

                        # Normalize class names for standard PPE mapping
                        cls_name_clean = cls_name.lower().replace(" ", "_").replace("-", "_")
                        
                        # Map common class names
                        if cls_name_clean in ["person", "human", "worker"]:
                            mapped_class = "person"
                        elif cls_name_clean in ["helmet", "hard_hat", "hardhat", "head_protection"]:
                            mapped_class = "helmet"
                        elif cls_name_clean in ["vest", "safety_vest", "hi_vis", "jacket"]:
                            mapped_class = "safety_vest"
                        elif cls_name_clean in ["boots", "safety_boot", "shoes", "footwear"]:
                            mapped_class = "safety_boot"
                        else:
                            mapped_class = cls_name_clean

                        detections.append(Detection(
                            bbox=[int(xyxy[0]), int(xyxy[1]), int(xyxy[2]), int(xyxy[3])],
                            class_name=mapped_class,
                            confidence=conf,
                            class_id=cls_id
                        ))
            except Exception as e:
                logger.error(f"Inference error: {e}")

        # If fallback or standard YOLO model (which only detects person class natively),
        # analyze detected persons and infer/estimate PPE presence for fallback demonstration
        if not self.is_custom_model:
            detections = self._enrich_fallback_detections(frame, detections)

        return detections

    def _enrich_fallback_detections(self, frame, detections):
        """
        In standard mode (when custom best.pt is not present), standard YOLO detects persons.
        To ensure the demo system can showcase PPE compliance analysis immediately,
        this method inspects color channels (e.g. bright yellow/orange for vest/helmet)
        in candidate regions of detected persons to infer helmets and safety vests.
        """
        persons = [d for d in detections if d.class_name == "person"]
        enriched = list(detections)

        for person in persons:
            x1, y1, x2, y2 = person.bbox
            pw = max(1, x2 - x1)
            ph = max(1, y2 - y1)

            # Extract crop safety checks
            x1_c, y1_c = max(0, x1), max(0, y1)
            x2_c, y2_c = min(frame.shape[1], x2), min(frame.shape[0], y2)

            if x2_c <= x1_c or y2_c <= y1_c:
                continue

            person_crop = frame[y1_c:y2_c, x1_c:x2_c]
            h_crop, w_crop = person_crop.shape[:2]

            # Head region (top 25%)
            head_crop = person_crop[0:int(h_crop*0.25), :]
            # Torso region (25% to 65%)
            torso_crop = person_crop[int(h_crop*0.25):int(h_crop*0.65), :]
            # Feet region (70% to 100%)
            feet_crop = person_crop[int(h_crop*0.70):, :]

            # Brightness/Color detection heuristics for hi-vis vests and hard hats in demo mode
            has_helmet = self._check_helmet_color(head_crop)
            has_vest = self._check_vest_color(torso_crop)
            has_boots = self._check_dark_boots(feet_crop)

            if has_helmet:
                enriched.append(Detection(
                    bbox=[x1, y1, x2, y1 + int(ph * 0.25)],
                    class_name="helmet",
                    confidence=0.82
                ))
            if has_vest:
                enriched.append(Detection(
                    bbox=[x1, y1 + int(ph * 0.25), x2, y1 + int(ph * 0.65)],
                    class_name="safety_vest",
                    confidence=0.88
                ))
            if has_boots:
                enriched.append(Detection(
                    bbox=[x1, y1 + int(ph * 0.70), x2, y2],
                    class_name="safety_boot",
                    confidence=0.79
                ))

        return enriched

    def _check_helmet_color(self, crop):
        if crop is None or crop.size == 0:
            return False
        try:
            import cv2
            hsv = cv2.cvtColor(crop, cv2.COLOR_BGR2HSV)
            total_pixels = float(crop.shape[0] * crop.shape[1])

            # Yellow/Orange/Red hard hats
            yellow_orange = cv2.inRange(hsv, (0, 50, 100), (45, 255, 255))
            # White hard hats (low saturation, high brightness)
            white_mask = cv2.inRange(hsv, (0, 0, 180), (180, 45, 255))
            # Blue hard hats
            blue_mask = cv2.inRange(hsv, (90, 60, 100), (130, 255, 255))

            combined = cv2.bitwise_or(yellow_orange, cv2.bitwise_or(white_mask, blue_mask))
            ratio = float(np.sum(combined > 0)) / total_pixels
            return ratio > 0.05
        except Exception:
            return False

    def _check_vest_color(self, crop):
        if crop is None or crop.size == 0:
            return False
        try:
            import cv2
            hsv = cv2.cvtColor(crop, cv2.COLOR_BGR2HSV)
            total_pixels = float(crop.shape[0] * crop.shape[1])

            # High-visibility fluorescent Yellow, Lime, Orange
            hi_vis_mask = cv2.inRange(hsv, (10, 40, 110), (95, 255, 255))
            ratio = float(np.sum(hi_vis_mask > 0)) / total_pixels
            return ratio > 0.06
        except Exception:
            return False

    def _check_dark_boots(self, crop):
        if crop is None or crop.size == 0:
            return False
        try:
            import cv2
            gray = cv2.cvtColor(crop, cv2.COLOR_BGR2GRAY)
            dark_ratio = float(np.sum(gray < 90)) / float(crop.shape[0] * crop.shape[1])
            return dark_ratio > 0.15
        except Exception:
            return False
