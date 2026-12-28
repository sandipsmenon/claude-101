"""Business logic for the dashboard resource."""

from app.schemas.dashboard import DashboardMetrics, DashboardResponse, OperationalStatus
from app.services.items_service import ItemsService


class DashboardService:
    """Assembles the overview page content."""

    def __init__(self, items_service: ItemsService) -> None:
        self._items_service = items_service

    def get_dashboard(self) -> DashboardResponse:
        """Return the summary. The project count always matches the items resource."""
        return DashboardResponse(
            title="Engineering Dashboard",
            description="AI-assisted engineering monorepo demonstration",
            metrics=DashboardMetrics(
                frontend_status=OperationalStatus.OPERATIONAL,
                backend_status=OperationalStatus.OPERATIONAL,
                total_projects=self._items_service.list_items().total,
            ),
        )
