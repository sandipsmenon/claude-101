"""Dependency providers: the only place where services are constructed.

Route handlers ask for the `*Dep` aliases. Tests replace a provider through
`app.dependency_overrides`.
"""

from typing import Annotated

from fastapi import Depends

from app.core.config import Settings, get_settings
from app.services.dashboard_service import DashboardService
from app.services.health_service import HealthService
from app.services.hosts_service import HostsService
from app.services.items_service import ItemsService

SettingsDep = Annotated[Settings, Depends(get_settings)]


def get_health_service(settings: SettingsDep) -> HealthService:
    """Provide the health service."""
    return HealthService(settings)


def get_items_service() -> ItemsService:
    """Provide the items service."""
    return ItemsService()


HealthServiceDep = Annotated[HealthService, Depends(get_health_service)]
ItemsServiceDep = Annotated[ItemsService, Depends(get_items_service)]


def get_dashboard_service(items_service: ItemsServiceDep) -> DashboardService:
    """Provide the dashboard service."""
    return DashboardService(items_service)


def get_hosts_service(items_service: ItemsServiceDep) -> HostsService:
    """Provide the hosts service."""
    return HostsService(items_service)


HostsServiceDep = Annotated[HostsService, Depends(get_hosts_service)]
DashboardServiceDep = Annotated[DashboardService, Depends(get_dashboard_service)]
