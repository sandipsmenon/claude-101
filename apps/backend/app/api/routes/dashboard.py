"""Routes for the dashboard resource."""

from fastapi import APIRouter

from app.api.dependencies import DashboardServiceDep
from app.schemas.dashboard import DashboardResponse

router = APIRouter(prefix="/dashboard", tags=["dashboard"])


@router.get("", summary="Get the dashboard summary")
def get_dashboard(service: DashboardServiceDep) -> DashboardResponse:
    """Return the overview page content."""
    return service.get_dashboard()
