"""Response schemas for the dashboard resource."""

from enum import StrEnum

from pydantic import BaseModel, Field


class OperationalStatus(StrEnum):
    """Whether an application is available."""

    OPERATIONAL = "operational"
    DEGRADED = "degraded"


class DashboardMetrics(BaseModel):
    """Headline figures shown on the overview page."""

    frontend_status: OperationalStatus
    backend_status: OperationalStatus
    total_projects: int = Field(ge=0)


class DashboardResponse(BaseModel):
    """Content of the overview page."""

    title: str
    description: str
    metrics: DashboardMetrics
