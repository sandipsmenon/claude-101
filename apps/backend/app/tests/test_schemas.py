"""Unit tests for schema validation."""

import pytest
from pydantic import ValidationError

from app.schemas.dashboard import DashboardMetrics
from app.schemas.health import HealthResponse
from app.schemas.hosts import HostUsage
from app.schemas.items import Item, ItemsResponse


def test_item_accepts_a_known_status() -> None:
    item = Item.model_validate({"id": 1, "name": "App", "type": "React", "status": "inactive"})

    assert item.model_dump(mode="json")["status"] == "inactive"


@pytest.mark.parametrize(
    "override",
    [{"id": 0}, {"name": ""}, {"type": ""}, {"status": "unknown"}],
    ids=["id-below-one", "empty-name", "empty-type", "unknown-status"],
)
def test_item_rejects_invalid_values(override: dict[str, object]) -> None:
    valid: dict[str, object] = {"id": 1, "name": "App", "type": "React", "status": "active"}

    with pytest.raises(ValidationError):
        Item.model_validate(valid | override)


def test_items_response_rejects_negative_total() -> None:
    with pytest.raises(ValidationError):
        ItemsResponse(items=[], total=-1)


def test_health_response_rejects_unknown_status() -> None:
    with pytest.raises(ValidationError):
        HealthResponse.model_validate({"status": "broken", "service": "s", "version": "1"})


def test_dashboard_metrics_requires_every_field() -> None:
    with pytest.raises(ValidationError):
        DashboardMetrics.model_validate({"frontend_status": "operational"})


@pytest.mark.parametrize("field", ["cpu_percent", "memory_percent"])
@pytest.mark.parametrize("value", [-1, 101])
def test_host_usage_rejects_values_that_are_not_percentages(field: str, value: int) -> None:
    valid = {"cpu_percent": 0, "memory_percent": 100}

    with pytest.raises(ValidationError):
        HostUsage.model_validate(valid | {field: value})
