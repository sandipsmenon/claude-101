"""Tests for application-wide behaviour: CORS, documentation, and routing."""

import pytest
from fastapi.testclient import TestClient

from tests.conftest import ALLOWED_ORIGIN


def test_cors_allows_configured_origin(client: TestClient) -> None:
    response = client.get("/api/v1/health", headers={"Origin": ALLOWED_ORIGIN})

    assert response.headers["access-control-allow-origin"] == ALLOWED_ORIGIN


def test_cors_ignores_unknown_origin(client: TestClient) -> None:
    response = client.get("/api/v1/health", headers={"Origin": "http://other.test"})

    assert "access-control-allow-origin" not in response.headers


@pytest.mark.parametrize("path", ["/docs", "/openapi.json"])
def test_api_documentation_is_served(client: TestClient, path: str) -> None:
    assert client.get(path).status_code == 200


def test_unknown_path_returns_404(client: TestClient) -> None:
    assert client.get("/api/v1/unknown").status_code == 404
