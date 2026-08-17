from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from backend.database.db import get_db
from backend.database import crud

router = APIRouter(prefix="/violations", tags=["Violations"])

@router.get("")
def list_violations(
    limit: int = Query(50, ge=1, le=500),
    offset: int = Query(0, ge=0),
    violation_type: str = Query(None),
    db: Session = Depends(get_db)
):
    violations = crud.get_recent_violations(db, limit=limit, offset=offset, violation_type=violation_type)
    total_count = crud.count_violations(db)
    return {
        "total": total_count,
        "items": violations
    }
