"""Response schemas for the health resource."""

from typing import Literal

from pydantic import BaseModel


class HealthResponse(BaseModel):
    """Liveness information for the service."""

    status: Literal["healthy"]
    service: str
    version: str
