import datetime
from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text
from backend.database.db import Base

class ViolationEvent(Base):
    __tablename__ = "violation_events"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    timestamp = Column(DateTime, default=datetime.datetime.utcnow, index=True)
    worker_id = Column(String, index=True)
    camera_id = Column(String, default="CAM-01")
    violation_type = Column(String, index=True) # MISSING_HELMET, MISSING_VEST, MISSING_BOOTS, MULTIPLE_VIOLATIONS
    confidence = Column(Float)
    screenshot_path = Column(String, nullable=True)
    details = Column(Text, nullable=True)

class Worker(Base):
    __tablename__ = "workers"

    id = Column(Integer, primary_key=True, index=True, autoincrement=True)
    tracking_code = Column(String, unique=True, index=True) # e.g., "Worker #1"
    first_seen = Column(DateTime, default=datetime.datetime.utcnow)
    last_seen = Column(DateTime, default=datetime.datetime.utcnow)
    current_status = Column(String, default="COMPLIANT") # COMPLIANT, VIOLATION
    helmet_status = Column(Boolean, default=True)
    vest_status = Column(Boolean, default=True)
    boots_status = Column(Boolean, default=True)
    total_violations = Column(Integer, default=0)

class Camera(Base):
    __tablename__ = "cameras"

    id = Column(String, primary_key=True, index=True) # e.g. "CAM-01"
    name = Column(String)
    source_type = Column(String) # "webcam", "file", "rtsp", "demo"
    source_url = Column(String)
    status = Column(String, default="ONLINE") # "ONLINE", "OFFLINE"

class SystemSettings(Base):
    __tablename__ = "system_settings"

    id = Column(Integer, primary_key=True, default=1)
    confidence_threshold = Column(Float, default=0.45)
    alert_cooldown_seconds = Column(Integer, default=10)
    required_helmet = Column(Boolean, default=True)
    required_vest = Column(Boolean, default=True)
    required_boots = Column(Boolean, default=True)
    model_path = Column(String, default="models/best.pt")
    detection_fps = Column(Integer, default=15)
    active_camera_id = Column(String, default="CAM-01")
