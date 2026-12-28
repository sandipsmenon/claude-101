"""Business logic for the health resource."""

from app.core.config import Settings
from app.schemas.health import HealthResponse


class HealthService:
    """Reports the state of this service."""

    def __init__(self, settings: Settings) -> None:
        self._settings = settings

    def get_health(self) -> HealthResponse:
        """Return the service identity. Answering at all means it is healthy."""
        return HealthResponse(
            status="healthy",
            service=self._settings.service_name,
            version=self._settings.version,
        )
