"""
Feed router for handling home feed endpoints.
"""
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_optional_user
from app.schemas.feed import FeedResponse
from app.services.feed_service import FeedService
from app.models.user import User

router = APIRouter()


@router.get("", response_model=FeedResponse)
async def get_feed(
    page: int = 1,
    page_size: int = 20,
    category: Optional[str] = None,
    db: AsyncSession = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user)
):
    """Get mixed content feed for home page (Xiaohongshu-style).
    Returns interleaved orders, courses, and OPC profiles.

    Args:
        page: Page number (1-indexed)
        page_size: Items per page
        category: Optional category filter
        db: Database session
        current_user: Optional authenticated user

    Returns:
        FeedResponse: Mixed feed items with pagination
    """
    user_id = current_user.id if current_user else None

    service = FeedService(db)
    feed = await service.get_feed(
        page=page,
        page_size=page_size,
        category=category,
        user_id=user_id
    )

    return feed
