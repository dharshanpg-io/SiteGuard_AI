from pydantic import BaseModel
from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.database.db import get_db
from backend.database import crud
from backend.services.video_stream import video_manager

router = APIRouter(prefix="/settings", tags=["Settings"])

class SettingsUpdate(BaseModel):
    confidence_threshold: float = None
    alert_cooldown_seconds: int = None
    required_helmet: bool = None
    required_vest: bool = None
    required_boots: bool = None
    model_path: str = None
    detection_fps: int = None

@router.get("")
def read_settings(db: Session = Depends(get_db)):
    s = crud.get_settings(db)
    return {
        "confidence_threshold": s.confidence_threshold,
        "alert_cooldown_seconds": s.alert_cooldown_seconds,
        "required_helmet": s.required_helmet,
        "required_vest": s.required_vest,
        "required_boots": s.required_boots,
        "model_path": s.model_path,
        "detection_fps": s.detection_fps,
        "active_camera_id": s.active_camera_id,
        "is_custom_model_loaded": video_manager.detector.is_custom_model,
        "loaded_model_name": video_manager.detector.model_name
    }

@router.post("")
def update_settings_endpoint(payload: SettingsUpdate, db: Session = Depends(get_db)):
    updated_dict = payload.model_dump(exclude_unset=True)
    s = crud.update_settings(db, updated_dict)
    
    # Sync with live video stream manager
    video_manager._sync_settings()

    return {
        "status": "success",
        "settings": s
    }
