"""Routes for the health resource."""

from fastapi import APIRouter

from app.api.dependencies import HealthServiceDep
from app.schemas.health import HealthResponse

router = APIRouter(prefix="/health", tags=["health"])


@router.get("", summary="Check service health")
def get_health(service: HealthServiceDep) -> HealthResponse:
    """Return the service status, name, and version."""
    return service.get_health()
