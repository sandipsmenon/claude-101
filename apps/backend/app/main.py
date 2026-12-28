"""Application factory and ASGI entry point (`app.main:app`)."""

import logging

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.routing import APIRoute

from app.api.router import api_v1_router
from app.core.config import Settings, get_settings
from app.core.logging import configure_logging

logger = logging.getLogger(__name__)


def _operation_id(route: APIRoute) -> str:
    """Use the handler name, so generated client types stay readable."""
    return route.name


def create_app(settings: Settings | None = None) -> FastAPI:
    """Build the application. Tests pass explicit settings; the server uses the environment."""
    settings = settings or get_settings()
    configure_logging(settings.log_level)

    app = FastAPI(
        title="Engineering Playbook API",
        description="Stubbed API for the AI Engineering Monorepo Playbook.",
        version=settings.version,
        generate_unique_id_function=_operation_id,
    )
    # Handlers that depend on settings see the same object the factory received.
    app.dependency_overrides[get_settings] = lambda: settings
    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origins,
        allow_methods=["GET"],
        allow_headers=["Accept", "Content-Type"],
    )
    app.include_router(api_v1_router)

    logger.info("Created %s %s", settings.service_name, settings.version)
    return app


app = create_app()
