"""Fixtures for the HTTP-level tests."""

from collections.abc import Iterator

import pytest
from fastapi import FastAPI
from fastapi.testclient import TestClient

from app.core.config import Settings
from app.main import create_app

ALLOWED_ORIGIN = "http://frontend.test"


@pytest.fixture
def app() -> FastAPI:
    """An application that ignores the developer's own .env file."""
    return create_app(Settings(_env_file=None, cors_origins=[ALLOWED_ORIGIN]))


@pytest.fixture
def client(app: FastAPI) -> Iterator[TestClient]:
    """An HTTP client bound to the test application."""
    with TestClient(app) as test_client:
        yield test_client
