"""Version 1 of the API. Register every resource router here."""

from fastapi import APIRouter

from app.api.routes import dashboard, health, hosts, items

api_v1_router = APIRouter(prefix="/api/v1")
api_v1_router.include_router(health.router)
api_v1_router.include_router(dashboard.router)
api_v1_router.include_router(items.router)
api_v1_router.include_router(hosts.router)
