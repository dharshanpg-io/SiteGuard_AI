import datetime
from sqlalchemy.orm import Session
from backend.database.models import ViolationEvent, Worker, Camera, SystemSettings
from backend.config import settings

def get_settings(db: Session) -> SystemSettings:
    s = db.query(SystemSettings).filter(SystemSettings.id == 1).first()
    if not s:
        s = SystemSettings(
            id=1,
            confidence_threshold=settings.CONFIDENCE_THRESHOLD,
            alert_cooldown_seconds=settings.ALERT_COOLDOWN_SECONDS,
            required_helmet=settings.REQUIRED_HELMET,
            required_vest=settings.REQUIRED_VEST,
            required_boots=settings.REQUIRED_BOOTS,
            model_path=str(settings.MODEL_PATH),
            detection_fps=settings.TARGET_FPS,
            active_camera_id="CAM-01"
        )
        db.add(s)
        db.commit()
        db.refresh(s)
    return s

def update_settings(db: Session, update_data: dict) -> SystemSettings:
    s = get_settings(db)
    for key, value in update_data.items():
        if hasattr(s, key) and value is not None:
            setattr(s, key, value)
    db.commit()
    db.refresh(s)
    return s

def create_violation_event(
    db: Session,
    worker_id: str,
    violation_type: str,
    confidence: float,
    screenshot_path: str = None,
    camera_id: str = "CAM-01",
    details: str = None
) -> ViolationEvent:
    event = ViolationEvent(
        timestamp=datetime.datetime.utcnow(),
        worker_id=worker_id,
        camera_id=camera_id,
        violation_type=violation_type,
        confidence=confidence,
        screenshot_path=screenshot_path,
        details=details
    )
    db.add(event)
    
    # Update worker violation stats
    w = db.query(Worker).filter(Worker.tracking_code == worker_id).first()
    if w:
        w.current_status = "VIOLATION"
        w.total_violations += 1
        w.last_seen = datetime.datetime.utcnow()
    else:
        w = Worker(
            tracking_code=worker_id,
            first_seen=datetime.datetime.utcnow(),
            last_seen=datetime.datetime.utcnow(),
            current_status="VIOLATION",
            total_violations=1
        )
        db.add(w)

    db.commit()
    db.refresh(event)
    return event

def get_recent_violations(db: Session, limit: int = 50, offset: int = 0, violation_type: str = None):
    query = db.query(ViolationEvent)
    if violation_type:
        query = query.filter(ViolationEvent.violation_type == violation_type)
    return query.order_by(ViolationEvent.timestamp.desc()).offset(offset).limit(limit).all()

def count_violations(db: Session):
    return db.query(ViolationEvent).count()

def get_workers(db: Session):
    return db.query(Worker).order_by(Worker.last_seen.desc()).all()

def upsert_worker(db: Session, tracking_code: str, helmet: bool, vest: bool, boots: bool, is_compliant: bool):
    w = db.query(Worker).filter(Worker.tracking_code == tracking_code).first()
    now = datetime.datetime.utcnow()
    status_str = "COMPLIANT" if is_compliant else "VIOLATION"
    if w:
        w.last_seen = now
        w.helmet_status = helmet
        w.vest_status = vest
        w.boots_status = boots
        w.current_status = status_str
    else:
        w = Worker(
            tracking_code=tracking_code,
            first_seen=now,
            last_seen=now,
            helmet_status=helmet,
            vest_status=vest,
            boots_status=boots,
            current_status=status_str,
            total_violations=0 if is_compliant else 1
        )
        db.add(w)
    db.commit()
    db.refresh(w)
    return w

def get_cameras(db: Session):
    cams = db.query(Camera).all()
    if not cams:
        cam = Camera(id="CAM-01", name="Main Site Gate", source_type="demo", source_url="demo_construction.mp4", status="ONLINE")
        db.add(cam)
        db.commit()
        cams = [cam]
    return cams
