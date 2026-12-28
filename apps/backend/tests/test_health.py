"""HTTP tests for GET /api/v1/health."""

from fastapi.testclient import TestClient


def test_get_health_returns_service_identity(client: TestClient) -> None:
    response = client.get("/api/v1/health")

    assert response.status_code == 200
    assert response.json() == {"status": "healthy", "service": "backend", "version": "1.0.0"}


def test_health_rejects_unsupported_method(client: TestClient) -> None:
    assert client.post("/api/v1/health").status_code == 405
