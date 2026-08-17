from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.database.db import get_db
from backend.database import crud
from backend.services.video_stream import video_manager

router = APIRouter(prefix="/workers", tags=["Workers"])

@router.get("")
def list_workers(db: Session = Depends(get_db)):
    workers = crud.get_workers(db)
    
    # Enrich with live telemetry status if available
    live_workers = {}
    if video_manager.latest_telemetry and "workers" in video_manager.latest_telemetry:
        for lw in video_manager.latest_telemetry["workers"]:
            live_workers[lw["worker_id"]] = lw

    result = []
    for w in workers:
        lw_data = live_workers.get(w.tracking_code, {})
        result.append({
            "id": w.id,
            "tracking_code": w.tracking_code,
            "first_seen": w.first_seen.isoformat() if w.first_seen else None,
            "last_seen": w.last_seen.isoformat() if w.last_seen else None,
            "current_status": w.current_status,
            "helmet_status": lw_data.get("helmet", w.helmet_status),
            "vest_status": lw_data.get("vest", w.vest_status),
            "boots_status": lw_data.get("boots", w.boots_status),
            "total_violations": w.total_violations,
            "is_active_in_frame": w.tracking_code in live_workers
        })

    return result
