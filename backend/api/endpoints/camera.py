import shutil
from pathlib import Path
from fastapi import APIRouter, UploadFile, File, Form, Depends, HTTPException
from sqlalchemy.orm import Session
from backend.database.db import get_db
from backend.database import crud
from backend.services.video_stream import video_manager
from backend.config import settings

router = APIRouter(prefix="/camera", tags=["Camera"])

@router.get("/status")
def get_camera_status():
    return {
        "is_running": video_manager.is_running,
        "source_type": video_manager.source_type,
        "source_url": video_manager.source_url
    }

@router.post("/start")
def start_camera(
    source_type: str = Form("demo"), # webcam, file, rtsp, demo
    source_url: str = Form(None),
    db: Session = Depends(get_db)
):
    video_manager.set_source(source_type, source_url)
    video_manager.start()
    
    crud.update_settings(db, {"active_camera_id": "CAM-01"})
    return {
        "status": "started",
        "source_type": source_type,
        "source_url": source_url
    }

@router.post("/stop")
def stop_camera():
    video_manager.stop()
    return {"status": "stopped"}

@router.post("/upload")
async def upload_video(file: UploadFile = File(...)):
    if not file.filename.endswith(('.mp4', '.avi', '.mov', '.mkv')):
        raise HTTPException(status_code=400, detail="Invalid video format. Upload MP4/AVI/MOV/MKV.")

    save_path = (settings.VIDEO_DIR / f"upload_{file.filename}").resolve()
    with open(save_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Switch stream source to uploaded video file
    video_manager.set_source("file", str(save_path))
    video_manager.start()

    return {
        "filename": file.filename,
        "saved_path": str(save_path),
        "status": "uploaded_and_started"
    }
