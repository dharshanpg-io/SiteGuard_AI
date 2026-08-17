import os
from pathlib import Path
from pydantic import BaseModel

BASE_DIR = Path(__file__).resolve().parent.parent

class AppConfig(BaseModel):
    PROJECT_NAME: str = "SiteGuard AI - Real-Time PPE Compliance Monitoring System"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api"
    
    # Paths
    BASE_DIR: Path = BASE_DIR
    DATA_DIR: Path = BASE_DIR / "data"
    VIDEO_DIR: Path = BASE_DIR / "data" / "videos"
    VIOLATION_DIR: Path = BASE_DIR / "data" / "violations"
    MODELS_DIR: Path = BASE_DIR / "models"
    MODEL_PATH: Path = BASE_DIR / "models" / "best.pt"
    FALLBACK_MODEL: str = "yolov8n.pt"
    
    # Database
    DATABASE_URL: str = f"sqlite:///{BASE_DIR / 'database.db'}"
    
    # Vision & Compliance Defaults
    CONFIDENCE_THRESHOLD: float = 0.45
    ALERT_COOLDOWN_SECONDS: int = 10
    
    REQUIRED_HELMET: bool = True
    REQUIRED_VEST: bool = True
    REQUIRED_BOOTS: bool = True
    
    # Stream settings
    TARGET_FPS: int = 15
    DEMO_VIDEO_PATH: Path = BASE_DIR / "data" / "videos" / "demo_construction.mp4"

settings = AppConfig()

# Ensure required directories exist
settings.DATA_DIR.mkdir(parents=True, exist_ok=True)
settings.VIDEO_DIR.mkdir(parents=True, exist_ok=True)
settings.VIOLATION_DIR.mkdir(parents=True, exist_ok=True)
settings.MODELS_DIR.mkdir(parents=True, exist_ok=True)
