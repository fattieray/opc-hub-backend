"""
Search router for handling search endpoints.
"""
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_optional_user, get_current_active_user
from app.schemas.feed import SearchResponse, TrendingSearchResponse
from app.schemas.common import SuccessResponse
from app.services.feed_service import FeedService
from app.models.user import User

router = APIRouter()


@router.get("", response_model=SearchResponse)
async def search(
    q: str,
    type: Optional[str] = None,  # all, order, course, opc
    page: int = 1,
    page_size: int = 20,
    db: AsyncSession = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user)
):
    """Search across orders, courses, and OPC profiles.

    Args:
        q: Search query string
        type: Filter by type ('all', 'order', 'course', 'opc')
        page: Page number (1-indexed)
        page_size: Items per page
        db: Database session
        current_user: Optional authenticated user

    Returns:
        SearchResponse: Search results with pagination

    Raises:
        HTTPException: If query is empty
    """
    if not q or not q.strip():
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail="Search query cannot be empty"
        )

    # Validate type filter
    valid_types = [None, 'all', 'order', 'course', 'opc']
    if type not in valid_types:
        raise HTTPException(
            status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
            detail=f"Invalid type filter. Must be one of: all, order, course, opc"
        )

    user_id = current_user.id if current_user else None

    service = FeedService(db)
    results = await service.search(
        query=q.strip(),
        type_filter=type,
        page=page,
        page_size=page_size,
        user_id=user_id
    )

    return results


@router.get("/trending", response_model=TrendingSearchResponse)
async def get_trending(
    limit: int = 10,
    db: AsyncSession = Depends(get_db)
):
    """Get trending search terms.

    Args:
        limit: Maximum number of trending terms to return
        db: Database session

    Returns:
        TrendingSearchResponse: List of trending search terms
    """
    service = FeedService(db)
    trending = await service.get_trending_searches(limit=limit)

    return TrendingSearchResponse(
        trending=trending,
        recent=[]
    )


@router.get("/recent", response_model=TrendingSearchResponse)
async def get_recent_searches(
    limit: int = 10,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Get current user's recent searches.

    Args:
        limit: Maximum number of recent searches to return
        current_user: Authenticated user
        db: Database session

    Returns:
        TrendingSearchResponse: List of user's recent search terms
    """
    service = FeedService(db)
    recent = await service.get_user_recent_searches(
        user_id=current_user.id,
        limit=limit
    )

    return TrendingSearchResponse(
        trending=[],
        recent=recent
    )


@router.delete("/recent", response_model=SuccessResponse)
async def clear_recent_searches(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """Clear user's search history.

    Args:
        current_user: Authenticated user
        db: Database session

    Returns:
        SuccessResponse: Confirmation message
    """
    service = FeedService(db)
    await service.clear_user_search_history(user_id=current_user.id)

    return SuccessResponse(message="Search history cleared successfully")
