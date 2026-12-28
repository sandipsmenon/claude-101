"""Response schemas for the items resource."""

from enum import StrEnum

from pydantic import BaseModel, Field


class ItemStatus(StrEnum):
    """Lifecycle state of an item."""

    ACTIVE = "active"
    INACTIVE = "inactive"


class Item(BaseModel):
    """One application in the monorepo."""

    id: int = Field(ge=1)
    name: str = Field(min_length=1)
    type: str = Field(min_length=1)
    status: ItemStatus


class ItemsResponse(BaseModel):
    """A list of items and its size."""

    items: list[Item]
    total: int = Field(ge=0)
