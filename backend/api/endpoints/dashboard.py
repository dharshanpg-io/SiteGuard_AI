from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from backend.database.db import get_db
from backend.database import crud
from backend.services.video_stream import video_manager

router = APIRouter(prefix="/dashboard", tags=["Dashboard"])

@router.get("/stats")
def get_dashboard_stats(db: Session = Depends(get_db)):
    workers = crud.get_workers(db)
    recent_violations = crud.get_recent_violations(db, limit=10)
    total_violations_count = crud.count_violations(db)

    active_workers_count = len(workers)
    compliant_workers_count = len([w for w in workers if w.current_status == "COMPLIANT"])
    violating_workers_count = len([w for w in workers if w.current_status == "VIOLATION"])

    compliance_pct = 100.0
    if active_workers_count > 0:
        compliance_pct = round((compliant_workers_count / active_workers_count) * 100, 1)

    # Use live video manager telemetry if active
    if video_manager.latest_telemetry and "stats" in video_manager.latest_telemetry:
        live_stats = video_manager.latest_telemetry["stats"]
        return {
            "total_workers": live_stats["total_workers"],
            "compliant_workers": live_stats["compliant_workers"],
            "violating_workers": live_stats["violating_workers"],
            "compliance_pct": live_stats["compliance_pct"],
            "helmet_violations": live_stats["helmet_violations"],
            "vest_violations": live_stats["vest_violations"],
            "boot_violations": live_stats["boot_violations"],
            "total_violations_logged": total_violations_count,
            "recent_violations": recent_violations,
            "active_camera_source": video_manager.source_type,
            "is_custom_model": video_manager.detector.is_custom_model,
            "model_name": video_manager.detector.model_name
        }

    return {
        "total_workers": active_workers_count,
        "compliant_workers": compliant_workers_count,
        "violating_workers": violating_workers_count,
        "compliance_pct": compliance_pct,
        "helmet_violations": len([w for w in workers if not w.helmet_status]),
        "vest_violations": len([w for w in workers if not w.vest_status]),
        "boot_violations": len([w for w in workers if not w.boots_status]),
        "total_violations_logged": total_violations_count,
        "recent_violations": recent_violations,
        "active_camera_source": video_manager.source_type,
        "is_custom_model": video_manager.detector.is_custom_model,
        "model_name": video_manager.detector.model_name
    }
