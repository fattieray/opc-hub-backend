"""
Feed and search schemas for request/response models.
"""
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict


class FeedItem(BaseModel):
    """A single feed item that can be an order, course, or OPC profile."""
    type: str  # 'order', 'course', 'opc'
    id: int
    title: str
    description: Optional[str] = None
    cover_image: Optional[str] = None
    tags: list[str] = []
    metadata: dict = {}  # Type-specific fields
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class FeedResponse(BaseModel):
    """Response for feed endpoint."""
    items: list[FeedItem]
    total: int
    page: int
    page_size: int
    has_more: bool

    model_config = ConfigDict(from_attributes=True)


class SearchRequest(BaseModel):
    """Request for search endpoint."""
    query: str
    type: Optional[str] = None  # 'all', 'order', 'course', 'opc'
    page: int = 1
    page_size: int = 20


class SearchResponse(BaseModel):
    """Response for search endpoint."""
    query: str
    items: list[FeedItem]
    total: int
    page: int
    page_size: int
    has_more: bool

    model_config = ConfigDict(from_attributes=True)


class TrendingSearchResponse(BaseModel):
    """Response for trending searches endpoint."""
    trending: list[str]
    recent: list[str] = []

    model_config = ConfigDict(from_attributes=True)
