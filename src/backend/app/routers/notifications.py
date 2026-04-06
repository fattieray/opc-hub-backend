"""
Notification router for handling notification endpoints.
"""
import logging
import math
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_active_user
from app.core.exceptions import NotFoundException
from app.models.user import User
from app.schemas.notification import (
    NotificationResponse,
    NotificationListResponse,
    NotificationMarkReadResponse,
    NotificationDeleteResponse,
    UnreadCountResponse
)
from app.services.notification_service import notification_service

logger = logging.getLogger(__name__)

router = APIRouter()


@router.get("", response_model=NotificationListResponse)
async def list_notifications(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(20, ge=1, le=100, description="Items per page"),
    is_read: Optional[bool] = Query(None, description="Filter by read status"),
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    List notifications for the current user.
    
    Supports pagination and filtering by read status.
    """
    try:
        notifications, total = await notification_service.get_notifications(
            db=db,
            user_id=current_user.id,
            page=page,
            page_size=page_size,
            is_read=is_read
        )
        
        unread_count = await notification_service.get_unread_count(
            db=db,
            user_id=current_user.id
        )
        
        total_pages = math.ceil(total / page_size) if total > 0 else 1
        
        return NotificationListResponse(
            items=[NotificationResponse.model_validate(n) for n in notifications],
            unread_count=unread_count,
            total=total,
            page=page,
            page_size=page_size,
            total_pages=total_pages
        )
    except Exception as e:
        logger.error(f"List notifications error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get notifications"
        )


@router.get("/unread-count", response_model=UnreadCountResponse)
async def get_unread_count(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get the count of unread notifications for the current user.
    """
    try:
        count = await notification_service.get_unread_count(
            db=db,
            user_id=current_user.id
        )
        return UnreadCountResponse(count=count)
    except Exception as e:
        logger.error(f"Get unread count error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get unread count"
        )


@router.put("/{notification_id}/read", response_model=NotificationMarkReadResponse)
async def mark_as_read(
    notification_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Mark a specific notification as read.
    """
    try:
        await notification_service.mark_as_read(
            db=db,
            user_id=current_user.id,
            notification_id=notification_id
        )
        return NotificationMarkReadResponse(
            success=True,
            message="Notification marked as read"
        )
    except NotFoundException:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found"
        )
    except Exception as e:
        logger.error(f"Mark as read error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to mark notification as read"
        )


@router.put("/read-all", response_model=NotificationMarkReadResponse)
async def mark_all_as_read(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Mark all notifications as read for the current user.
    """
    try:
        count = await notification_service.mark_all_as_read(
            db=db,
            user_id=current_user.id
        )
        return NotificationMarkReadResponse(
            success=True,
            message=f"{count} notification(s) marked as read"
        )
    except Exception as e:
        logger.error(f"Mark all as read error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to mark notifications as read"
        )


@router.delete("/{notification_id}", response_model=NotificationDeleteResponse)
async def delete_notification(
    notification_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Delete a specific notification.
    """
    try:
        await notification_service.delete_notification(
            db=db,
            user_id=current_user.id,
            notification_id=notification_id
        )
        return NotificationDeleteResponse(
            success=True,
            message="Notification deleted"
        )
    except NotFoundException:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Notification not found"
        )
    except Exception as e:
        logger.error(f"Delete notification error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to delete notification"
        )
