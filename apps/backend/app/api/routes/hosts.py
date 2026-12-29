"""Routes for the hosts resource."""

from fastapi import APIRouter, HTTPException

from app.api.dependencies import HostsServiceDep
from app.schemas.hosts import HostEnvironment, HostImpact, HostsResponse, HostStatus
from app.services.hosts_service import HostNotFoundError

router = APIRouter(prefix="/hosts", tags=["hosts"])


@router.get("", summary="List hosts")
def list_hosts(
    service: HostsServiceDep,
    environment: HostEnvironment | None = None,
    status: HostStatus | None = None,
) -> HostsResponse:
    """Return the hosts that run the projects, the ones that need attention first.

    The data is illustrative: no real machine is measured.
    """
    return service.list_hosts(environment=environment, status=status)


@router.get(
    "/{host_id}/impact",
    summary="Get the impact of losing a host",
    responses={404: {"description": "Host not found"}},
)
def get_host_impact(host_id: int, service: HostsServiceDep) -> HostImpact:
    """Return which projects on the host stay available without it. Nothing is changed."""
    try:
        return service.get_host_impact(host_id)
    except HostNotFoundError as error:
        raise HTTPException(status_code=404, detail="Host not found") from error
