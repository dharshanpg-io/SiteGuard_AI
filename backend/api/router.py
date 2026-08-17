from fastapi import APIRouter
from backend.api.endpoints import dashboard, violations, workers, camera, analytics, settings
from backend.api import websockets

api_router = APIRouter(prefix="/api")

api_router.include_router(dashboard.router)
api_router.include_router(violations.router)
api_router.include_router(workers.router)
api_router.include_router(camera.router)
api_router.include_router(analytics.router)
api_router.include_router(settings.router)
api_router.include_router(websockets.router)
