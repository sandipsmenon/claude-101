"""Unit tests for the service layer, without HTTP."""

from app.core.config import Settings
from app.services.dashboard_service import DashboardService
from app.services.health_service import HealthService
from app.services.items_service import ItemsService


def test_health_service_reports_configured_identity() -> None:
    settings = Settings(_env_file=None, service_name="orders", version="2.3.4")

    health = HealthService(settings).get_health()

    assert (health.service, health.version) == ("orders", "2.3.4")


def test_items_service_total_matches_items() -> None:
    response = ItemsService().list_items()

    assert response.total == len(response.items)


def test_items_service_callers_cannot_change_the_stub_data() -> None:
    ItemsService().list_items().items.clear()

    assert ItemsService().list_items().total == len(ItemsService().list_items().items) > 0


def test_dashboard_service_counts_items() -> None:
    items_service = ItemsService()

    dashboard = DashboardService(items_service).get_dashboard()

    assert dashboard.metrics.total_projects == items_service.list_items().total
