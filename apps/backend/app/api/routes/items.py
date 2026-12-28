"""Routes for the items resource."""

from fastapi import APIRouter

from app.api.dependencies import ItemsServiceDep
from app.schemas.items import ItemsResponse

router = APIRouter(prefix="/items", tags=["items"])


@router.get("", summary="List items")
def list_items(service: ItemsServiceDep) -> ItemsResponse:
    """Return every application in the monorepo."""
    return service.list_items()
