import unittest
import os
import shutil
import time
from pathlib import Path
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker

# Setup test environment
from backend.database.db import Base
from backend.database import models, crud
from backend.vision.association import WorkerPPEAssociation, bbox_overlap_ratio
from backend.vision.compliance_engine import ComplianceEngine
from backend.vision.detector import Detection, YOLODetector

class TestSiteGuardEngine(unittest.TestCase):
    def setUp(self):
        # Create in-memory SQLite database
        self.engine = create_engine("sqlite:///:memory:", connect_args={"check_same_thread": False})
        Base.metadata.create_all(bind=self.engine)
        self.Session = sessionmaker(bind=self.engine)
        self.db = self.Session()

    def tearDown(self):
        self.db.close()

    def test_database_crud(self):
        """Test database worker upsert and violation logging"""
        # Create worker
        w = crud.upsert_worker(self.db, "Worker #99", helmet=True, vest=False, boots=True, is_compliant=False)
        self.assertEqual(w.tracking_code, "Worker #99")
        self.assertEqual(w.current_status, "VIOLATION")

        # Create violation event
        event = crud.create_violation_event(
            self.db,
            worker_id="Worker #99",
            violation_type="MISSING_VEST",
            confidence=0.92,
            camera_id="CAM-01"
        )
        self.assertEqual(event.worker_id, "Worker #99")
        self.assertEqual(event.violation_type, "MISSING_VEST")
        self.assertEqual(crud.count_violations(self.db), 1)

    def test_spatial_ppe_association(self):
        """Test bounding box spatial overlap heuristic"""
        worker_dict = {
            "Worker #1": [100, 100, 200, 400] # height = 300, width = 100
        }
        ppe_detections = [
            Detection(bbox=[110, 105, 180, 150], class_name="helmet", confidence=0.90),      # Top 30% -> Helmet
            Detection(bbox=[110, 180, 190, 280], class_name="safety_vest", confidence=0.88),  # Middle -> Vest
            Detection(bbox=[110, 320, 190, 390], class_name="safety_boot", confidence=0.85)   # Feet -> Boot
        ]

        result = WorkerPPEAssociation.associate(worker_dict, ppe_detections)
        w1_data = result.get("Worker #1")
        self.assertIsNotNone(w1_data)
        self.assertTrue(w1_data["helmet"])
        self.assertTrue(w1_data["vest"])
        self.assertTrue(w1_data["boots"])

    def test_compliance_engine_cooldown(self):
        """Test alert debounce / cooldown timer logic"""
        engine = ComplianceEngine(cooldown_seconds=2, req_helmet=True, req_vest=True, req_boots=True)

        # 1st evaluation -> Violation detected & Should alert
        status_missing_helmet = {"helmet": False, "vest": True, "boots": True}
        is_comp, v_type, alert1 = engine.evaluate_worker("Worker #10", status_missing_helmet)
        self.assertFalse(is_comp)
        self.assertEqual(v_type, "MISSING_HELMET")
        self.assertTrue(alert1)

        # 2nd evaluation immediately after -> Violation detected BUT cooldown active (should NOT alert)
        is_comp2, v_type2, alert2 = engine.evaluate_worker("Worker #10", status_missing_helmet)
        self.assertFalse(is_comp2)
        self.assertFalse(alert2)

        # Wait 2.1s for cooldown to elapse
        time.sleep(2.1)
        is_comp3, v_type3, alert3 = engine.evaluate_worker("Worker #10", status_missing_helmet)
        self.assertFalse(is_comp3)
        self.assertTrue(alert3)

if __name__ == "__main__":
    unittest.main()
