"""Business logic for the items resource."""

from app.schemas.items import Item, ItemsResponse, ItemStatus

# Deterministic stub data. A real service would receive a repository instead.
_ITEMS: tuple[Item, ...] = (
    Item(id=1, name="Frontend Application", type="React", status=ItemStatus.ACTIVE),
    Item(id=2, name="Backend Application", type="Python", status=ItemStatus.ACTIVE),
)


class ItemsService:
    """Provides the applications in the monorepo."""

    def list_items(self) -> ItemsResponse:
        """Return every item with the total count."""
        return ItemsResponse(items=list(_ITEMS), total=len(_ITEMS))
