"""Routes for the hosts resource."""

from fastapi import APIRouter

from app.api.dependencies import HostsServiceDep
from app.schemas.hosts import HostEnvironment, HostsResponse, HostStatus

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
