"""Unit tests for the hosts service, without HTTP."""

import pytest

from app.schemas.hosts import HostEnvironment, HostsSummary, HostStatus, HostUsage
from app.services.hosts_service import HostNotFoundError, HostRecord, HostsService
from app.services.items_service import ItemsService

IDLE = HostUsage(cpu_percent=10, memory_percent=10)
BUSY = HostUsage(cpu_percent=95, memory_percent=10)


def make_record(
    hostname: str = "host-1",
    usage: HostUsage | None = IDLE,
    environment: HostEnvironment = HostEnvironment.PRODUCTION,
    project_ids: tuple[int, ...] = (),
    host_id: int = 1,
) -> HostRecord:
    return HostRecord(
        id=host_id, hostname=hostname, environment=environment, usage=usage, project_ids=project_ids
    )


def make_service(*records: HostRecord) -> HostsService:
    return HostsService(ItemsService(), hosts=records)


@pytest.mark.parametrize(
    ("cpu", "memory", "expected"),
    [
        (79, 79, HostStatus.HEALTHY),
        (80, 10, HostStatus.STRAINED),
        (10, 80, HostStatus.STRAINED),
    ],
    ids=["both-below-limit", "cpu-at-limit", "memory-at-limit"],
)
def test_status_follows_the_highest_usage(cpu: int, memory: int, expected: HostStatus) -> None:
    service = make_service(make_record(usage=HostUsage(cpu_percent=cpu, memory_percent=memory)))

    [host] = service.list_hosts().hosts

    assert host.status is expected


def test_reachable_host_reports_its_usage() -> None:
    usage = HostUsage(cpu_percent=42, memory_percent=58)

    [host] = make_service(make_record(usage=usage)).list_hosts().hosts

    assert host.usage == usage


def test_unreachable_host_is_offline_with_unknown_usage() -> None:
    [host] = make_service(make_record(usage=None)).list_hosts().hosts

    assert host.status is HostStatus.OFFLINE
    assert host.usage is None


def test_hosts_that_need_attention_come_first() -> None:
    service = make_service(
        make_record("a-healthy", IDLE), make_record("b-strained", BUSY), make_record("c-off", None)
    )

    hosts = service.list_hosts().hosts

    assert [host.hostname for host in hosts] == ["c-off", "b-strained", "a-healthy"]


def test_hosts_with_the_same_status_are_in_alphabetical_order() -> None:
    hosts = make_service(make_record("web-1"), make_record("api-1")).list_hosts().hosts

    assert [host.hostname for host in hosts] == ["api-1", "web-1"]


def test_host_without_projects_is_listed() -> None:
    [host] = make_service(make_record(project_ids=())).list_hosts().hosts

    assert host.projects == []


def test_unknown_project_is_not_hidden() -> None:
    service = make_service(make_record(project_ids=(999,)))

    with pytest.raises(KeyError):
        service.list_hosts()


def test_summary_counts_each_status() -> None:
    service = make_service(
        make_record("a", IDLE),
        make_record("b", IDLE),
        make_record("c", BUSY),
        make_record("d", None),
    )

    response = service.list_hosts()

    assert response.summary == HostsSummary(healthy=2, strained=1, offline=1)
    assert response.total == 4


def test_summary_counts_only_the_filtered_hosts() -> None:
    service = make_service(
        make_record("a", IDLE),
        make_record("b", BUSY),
        make_record("c", None, HostEnvironment.STAGING),
    )

    response = service.list_hosts(environment=HostEnvironment.PRODUCTION)

    assert response.summary == HostsSummary(healthy=1, strained=1, offline=0)
    assert response.total == 2


def test_filters_must_all_match() -> None:
    service = make_service(
        make_record("match", BUSY),
        make_record("wrong-status", IDLE),
        make_record("wrong-environment", BUSY, HostEnvironment.STAGING),
    )

    hosts = service.list_hosts(HostEnvironment.PRODUCTION, HostStatus.STRAINED).hosts

    assert [host.hostname for host in hosts] == ["match"]


def test_no_hosts_gives_an_empty_response() -> None:
    response = make_service().list_hosts()

    assert (response.hosts, response.total) == ([], 0)
    assert response.summary == HostsSummary(healthy=0, strained=0, offline=0)


@pytest.mark.parametrize(
    ("usage", "environment", "expected"),
    [
        (IDLE, HostEnvironment.PRODUCTION, ["other"]),
        (BUSY, HostEnvironment.PRODUCTION, ["other"]),
        (None, HostEnvironment.PRODUCTION, []),
        (IDLE, HostEnvironment.STAGING, []),
    ],
    ids=["healthy", "strained", "offline", "other-environment"],
)
def test_impact_names_the_hosts_that_can_replace_a_host(
    usage: HostUsage | None, environment: HostEnvironment, expected: list[str]
) -> None:
    service = make_service(
        make_record("lost", project_ids=(1,), host_id=1),
        make_record("other", usage, environment, project_ids=(1,), host_id=2),
    )

    [project] = service.get_host_impact(1).projects

    assert project.remaining_hosts == expected
    assert project.stays_available is bool(expected)


def test_impact_lists_remaining_hosts_alphabetically() -> None:
    service = make_service(
        make_record("web-1", project_ids=(1,), host_id=1),
        make_record("web-3", BUSY, project_ids=(1,), host_id=3),
        make_record("web-2", IDLE, project_ids=(1,), host_id=2),
    )

    [project] = service.get_host_impact(1).projects

    assert project.remaining_hosts == ["web-2", "web-3"]


def test_impact_when_every_project_is_covered() -> None:
    service = make_service(
        make_record("lost", project_ids=(1, 2), host_id=1),
        make_record("other", project_ids=(1, 2), host_id=2),
    )

    impact = service.get_host_impact(1)

    assert [project.stays_available for project in impact.projects] == [True, True]
    assert impact.all_stay_available is True


def test_impact_when_one_project_is_not_covered() -> None:
    service = make_service(
        make_record("lost", project_ids=(1, 2), host_id=1),
        make_record("other", project_ids=(1,), host_id=2),
    )

    impact = service.get_host_impact(1)

    assert [project.stays_available for project in impact.projects] == [True, False]
    assert impact.all_stay_available is False


def test_impact_of_a_host_without_projects() -> None:
    impact = make_service(make_record(project_ids=())).get_host_impact(1)

    assert (impact.projects, impact.all_stay_available) == ([], True)


def test_impact_of_a_host_that_is_already_offline() -> None:
    impact = make_service(make_record(usage=None, project_ids=(1,))).get_host_impact(1)

    assert impact.host.status is HostStatus.OFFLINE
    assert [project.stays_available for project in impact.projects] == [False]


def test_impact_of_an_unknown_host() -> None:
    with pytest.raises(HostNotFoundError):
        make_service(make_record(host_id=1)).get_host_impact(2)
