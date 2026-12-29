"""Response schemas for the hosts resource."""

from enum import StrEnum

from pydantic import BaseModel, Field


class HostEnvironment(StrEnum):
    """What a host is used for."""

    PRODUCTION = "production"
    STAGING = "staging"
    DEVELOPMENT = "development"


class HostStatus(StrEnum):
    """Condition of a host, derived from its usage."""

    HEALTHY = "healthy"
    STRAINED = "strained"
    OFFLINE = "offline"


class HostUsage(BaseModel):
    """Share of a host's capacity that is in use."""

    cpu_percent: int = Field(ge=0, le=100)
    memory_percent: int = Field(ge=0, le=100)


class HostedProject(BaseModel):
    """A project that runs on a host, as named by the items resource."""

    id: int = Field(ge=1)
    name: str = Field(min_length=1)


class Host(BaseModel):
    """One machine that runs projects."""

    id: int = Field(ge=1)
    hostname: str = Field(min_length=1)
    environment: HostEnvironment
    status: HostStatus
    usage: HostUsage | None = Field(description="Null when the host cannot be reached.")
    projects: list[HostedProject]


class HostsSummary(BaseModel):
    """Number of returned hosts in each condition."""

    healthy: int = Field(ge=0)
    strained: int = Field(ge=0)
    offline: int = Field(ge=0)


class HostsResponse(BaseModel):
    """The matching hosts, the ones that need attention first."""

    hosts: list[Host]
    total: int = Field(ge=0)
    summary: HostsSummary


class ProjectImpact(HostedProject):
    """What losing the host means for one of its projects."""

    remaining_hosts: list[str] = Field(
        description="Other hosts in the same environment that run the project and are not offline."
    )
    stays_available: bool = Field(
        description="Whether a host remains. Says nothing about its spare capacity."
    )


class HostImpact(BaseModel):
    """The situation without one host."""

    host: Host
    projects: list[ProjectImpact]
    all_stay_available: bool
