"""HTTP tests for GET /api/v1/items."""

from fastapi.testclient import TestClient


def test_list_items_returns_documented_response(client: TestClient) -> None:
    response = client.get("/api/v1/items")

    assert response.status_code == 200
    assert response.json() == {
        "items": [
            {"id": 1, "name": "Frontend Application", "type": "React", "status": "active"},
            {"id": 2, "name": "Backend Application", "type": "Python", "status": "active"},
        ],
        "total": 2,
    }


def test_list_items_is_deterministic(client: TestClient) -> None:
    assert client.get("/api/v1/items").json() == client.get("/api/v1/items").json()
