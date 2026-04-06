"""
Notification schemas for request/response models.
"""
from datetime import datetime
from enum import Enum
from typing import Optional, Any, Dict, List

from pydantic import BaseModel, ConfigDict


class NotificationType(str, Enum):
    """Notification type enum."""
    order_new_application = "order_new_application"
    order_status_change = "order_status_change"
    assignment_milestone_submitted = "assignment_milestone_submitted"
    assignment_milestone_reviewed = "assignment_milestone_reviewed"
    agent_message = "agent_message"
    system_announcement = "system_announcement"


class NotificationResponse(BaseModel):
    """Notification response schema."""
    model_config = ConfigDict(from_attributes=True)
    
    id: int
    type: NotificationType
    title: str
    content: Optional[str] = None
    is_read: bool
    created_at: datetime
    metadata: Optional[Dict[str, Any]] = None
    related_entity_type: Optional[str] = None
    related_entity_id: Optional[int] = None
    
    @classmethod
    def model_validate(cls, obj):
        """Custom validation to handle model differences."""
        data = {
            "id": obj.id,
            "type": obj.type,
            "title": obj.title,
            "content": obj.message,
            "is_read": obj.read_at is not None,
            "created_at": obj.created_at,
            "metadata": None,  # Model doesn't have metadata field currently
            "related_entity_type": obj.related_entity_type,
            "related_entity_id": obj.related_entity_id,
        }
        return cls(**data)


class NotificationListResponse(BaseModel):
    """Notification list response with pagination."""
    items: List[NotificationResponse]
    unread_count: int
    total: int
    page: int
    page_size: int
    total_pages: int


class NotificationSubscribeRequest(BaseModel):
    """Request to subscribe to notification types."""
    types: List[NotificationType]


class NotificationMarkReadResponse(BaseModel):
    """Response for marking notification as read."""
    success: bool
    message: str


class NotificationDeleteResponse(BaseModel):
    """Response for deleting notification."""
    success: bool
    message: str


class UnreadCountResponse(BaseModel):
    """Unread count response."""
    count: int
