import os
import logging
from pathlib import Path
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from backend.config import settings
from backend.database.db import init_db
from backend.api.router import api_router
from backend.services.video_stream import video_manager

# Configure Logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] %(name)s: %(message)s"
)
logger = logging.getLogger("siteguard.main")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Real-Time Construction Site Worker PPE Compliance Monitoring System API"
)

# CORS configuration for local React frontend
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount static directory for violation screenshot images
violations_dir = settings.VIOLATION_DIR
violations_dir.mkdir(parents=True, exist_ok=True)
app.mount("/static/violations", StaticFiles(directory=str(violations_dir)), name="violations_static")

# Include API Routers
app.include_router(api_router)

@app.on_event("startup")
def on_startup():
    logger.info("Initializing SiteGuard AI Database & Services...")
    init_db()
    # Pre-start video stream in demo mode
    video_manager.start()
    logger.info("SiteGuard AI application started successfully.")

@app.on_event("shutdown")
def on_shutdown():
    logger.info("Shutting down SiteGuard AI Services...")
    video_manager.stop()

@app.get("/")
def root():
    return {
        "status": "online",
        "system": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "docs_url": "/docs"
    }

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("backend.main:app", host="0.0.0.0", port=8000, reload=True)
