"""HTTP tests for GET /api/v1/dashboard."""

from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.api.dependencies import get_items_service
from app.schemas.items import ItemsResponse
from app.services.items_service import ItemsService


def test_get_dashboard_returns_documented_response(client: TestClient) -> None:
    response = client.get("/api/v1/dashboard")

    assert response.status_code == 200
    assert response.json() == {
        "title": "Engineering Dashboard",
        "description": "AI-assisted engineering monorepo demonstration",
        "metrics": {
            "frontend_status": "operational",
            "backend_status": "operational",
            "total_projects": 2,
        },
    }


def test_dashboard_uses_the_injected_items_service(app: FastAPI, client: TestClient) -> None:
    class EmptyItemsService(ItemsService):
        def list_items(self) -> ItemsResponse:
            return ItemsResponse(items=[], total=0)

    app.dependency_overrides[get_items_service] = EmptyItemsService

    response = client.get("/api/v1/dashboard")

    assert response.json()["metrics"]["total_projects"] == 0
