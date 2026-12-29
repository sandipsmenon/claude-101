"""HTTP tests for the hosts resource."""

import pytest
from fastapi.testclient import TestClient

FRONTEND = {"id": 1, "name": "Frontend Application"}
BACKEND = {"id": 2, "name": "Backend Application"}


def test_list_hosts_returns_documented_response(client: TestClient) -> None:
    response = client.get("/api/v1/hosts")

    assert response.status_code == 200
    assert response.json() == {
        "hosts": [
            {
                "id": 4,
                "hostname": "spare-dev-1",
                "environment": "development",
                "status": "offline",
                "usage": None,
                "projects": [],
            },
            {
                "id": 2,
                "hostname": "api-prod-1",
                "environment": "production",
                "status": "strained",
                "usage": {"cpu_percent": 71, "memory_percent": 86},
                "projects": [BACKEND],
            },
            {
                "id": 3,
                "hostname": "shared-staging-1",
                "environment": "staging",
                "status": "healthy",
                "usage": {"cpu_percent": 23, "memory_percent": 47},
                "projects": [FRONTEND, BACKEND],
            },
            {
                "id": 1,
                "hostname": "web-prod-1",
                "environment": "production",
                "status": "healthy",
                "usage": {"cpu_percent": 42, "memory_percent": 58},
                "projects": [FRONTEND],
            },
            {
                "id": 5,
                "hostname": "web-prod-2",
                "environment": "production",
                "status": "healthy",
                "usage": {"cpu_percent": 35, "memory_percent": 49},
                "projects": [FRONTEND],
            },
        ],
        "total": 5,
        "summary": {"healthy": 3, "strained": 1, "offline": 1},
    }


def test_list_hosts_is_deterministic(client: TestClient) -> None:
    assert client.get("/api/v1/hosts").json() == client.get("/api/v1/hosts").json()


def test_projects_match_the_items_resource(client: TestClient) -> None:
    items = client.get("/api/v1/items").json()["items"]
    known = [{"id": item["id"], "name": item["name"]} for item in items]

    hosts = client.get("/api/v1/hosts").json()["hosts"]

    hosted = [project for host in hosts for project in host["projects"]]
    assert hosted
    assert all(project in known for project in hosted)


@pytest.mark.parametrize(
    ("query", "expected"),
    [
        ("environment=production", ["api-prod-1", "web-prod-1", "web-prod-2"]),
        ("status=offline", ["spare-dev-1"]),
        ("environment=production&status=strained", ["api-prod-1"]),
    ],
    ids=["environment", "status", "both"],
)
def test_list_hosts_filters(client: TestClient, query: str, expected: list[str]) -> None:
    response = client.get(f"/api/v1/hosts?{query}")

    assert response.status_code == 200
    assert [host["hostname"] for host in response.json()["hosts"]] == expected


def test_list_hosts_without_a_match_is_empty(client: TestClient) -> None:
    response = client.get("/api/v1/hosts?environment=production&status=offline")

    assert response.status_code == 200
    assert response.json() == {
        "hosts": [],
        "total": 0,
        "summary": {"healthy": 0, "strained": 0, "offline": 0},
    }


@pytest.mark.parametrize("parameter", ["environment", "status"])
@pytest.mark.parametrize("value", ["unknown", "PRODUCTION", "OFFLINE", ""])
def test_list_hosts_rejects_unsupported_filters(
    client: TestClient, parameter: str, value: str
) -> None:
    response = client.get("/api/v1/hosts", params={parameter: value})

    assert response.status_code == 422
    assert response.json()["detail"][0]["loc"] == ["query", parameter]


def test_get_host_impact_returns_documented_response(client: TestClient) -> None:
    response = client.get("/api/v1/hosts/1/impact")

    assert response.status_code == 200
    assert response.json() == {
        "host": {
            "id": 1,
            "hostname": "web-prod-1",
            "environment": "production",
            "status": "healthy",
            "usage": {"cpu_percent": 42, "memory_percent": 58},
            "projects": [FRONTEND],
        },
        "projects": [FRONTEND | {"remaining_hosts": ["web-prod-2"], "stays_available": True}],
        "all_stay_available": True,
    }


def test_host_impact_shows_the_host_as_in_the_list(client: TestClient) -> None:
    for host in client.get("/api/v1/hosts").json()["hosts"]:
        impact = client.get(f"/api/v1/hosts/{host['id']}/impact").json()

        assert impact["host"] == host


def test_get_host_impact_rejects_an_unknown_host(client: TestClient) -> None:
    response = client.get("/api/v1/hosts/999/impact")

    assert response.status_code == 404
    assert response.json() == {"detail": "Host not found"}


def test_get_host_impact_rejects_an_invalid_identifier(client: TestClient) -> None:
    response = client.get("/api/v1/hosts/web-prod-1/impact")

    assert response.status_code == 422
    assert response.json()["detail"][0]["loc"] == ["path", "host_id"]
