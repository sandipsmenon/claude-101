"""Business logic for the hosts resource."""

from collections import Counter
from dataclasses import dataclass

from app.schemas.hosts import (
    Host,
    HostedProject,
    HostEnvironment,
    HostsResponse,
    HostsSummary,
    HostStatus,
    HostUsage,
)
from app.services.items_service import ItemsService

STRAINED_FROM_PERCENT = 80

# Hosts that need attention first.
_STATUS_ORDER = (HostStatus.OFFLINE, HostStatus.STRAINED, HostStatus.HEALTHY)


@dataclass(frozen=True)
class HostRecord:
    """Known facts about a host. Its status is derived, so the two cannot disagree."""

    id: int
    hostname: str
    environment: HostEnvironment
    usage: HostUsage | None
    project_ids: tuple[int, ...]


# Deterministic stub data. A real service would receive a repository instead.
_HOSTS: tuple[HostRecord, ...] = (
    HostRecord(
        id=1,
        hostname="web-prod-1",
        environment=HostEnvironment.PRODUCTION,
        usage=HostUsage(cpu_percent=42, memory_percent=58),
        project_ids=(1,),
    ),
    HostRecord(
        id=2,
        hostname="api-prod-1",
        environment=HostEnvironment.PRODUCTION,
        usage=HostUsage(cpu_percent=71, memory_percent=86),
        project_ids=(2,),
    ),
    HostRecord(
        id=3,
        hostname="shared-staging-1",
        environment=HostEnvironment.STAGING,
        usage=HostUsage(cpu_percent=23, memory_percent=47),
        project_ids=(1, 2),
    ),
    HostRecord(
        id=4,
        hostname="spare-dev-1",
        environment=HostEnvironment.DEVELOPMENT,
        usage=None,
        project_ids=(),
    ),
)


class HostsService:
    """Provides the hosts and judges their condition."""

    def __init__(self, items_service: ItemsService, hosts: tuple[HostRecord, ...] = _HOSTS) -> None:
        self._items_service = items_service
        self._hosts = hosts

    def list_hosts(
        self,
        environment: HostEnvironment | None = None,
        status: HostStatus | None = None,
    ) -> HostsResponse:
        """Return the hosts that match every given filter, with a summary of them."""
        project_names = {item.id: item.name for item in self._items_service.list_items().items}
        hosts = [
            host
            for host in (_to_host(record, project_names) for record in self._hosts)
            if environment in (None, host.environment) and status in (None, host.status)
        ]
        hosts.sort(key=lambda host: (_STATUS_ORDER.index(host.status), host.hostname))
        return HostsResponse(hosts=hosts, total=len(hosts), summary=_summarize(hosts))


def _to_host(record: HostRecord, project_names: dict[int, str]) -> Host:
    """Complete a record with its status and project names. An unknown project is a data error."""
    return Host(
        id=record.id,
        hostname=record.hostname,
        environment=record.environment,
        status=_status_from(record.usage),
        usage=record.usage,
        projects=[HostedProject(id=id_, name=project_names[id_]) for id_ in record.project_ids],
    )


def _status_from(usage: HostUsage | None) -> HostStatus:
    if usage is None:
        return HostStatus.OFFLINE
    if max(usage.cpu_percent, usage.memory_percent) >= STRAINED_FROM_PERCENT:
        return HostStatus.STRAINED
    return HostStatus.HEALTHY


def _summarize(hosts: list[Host]) -> HostsSummary:
    counts = Counter(host.status for host in hosts)
    return HostsSummary(
        healthy=counts[HostStatus.HEALTHY],
        strained=counts[HostStatus.STRAINED],
        offline=counts[HostStatus.OFFLINE],
    )
