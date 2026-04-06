"""
Notification model for user notifications.
Handles system notifications, order updates, milestones, and achievements.
"""
from datetime import datetime
from typing import TYPE_CHECKING, Optional

from sqlalchemy import (
    BigInteger, DateTime, Enum, ForeignKey, Index, String, Text
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.models.user import User


class Notification(Base, TimestampMixin):
    """
    Notification model for user notifications.
    
    Supports various notification types:
    - order_match: New order matches for OPC users
    - milestone: Milestone updates
    - system: System announcements
    - achievement: User achievements
    - agent: Agent messages/updates
    """
    
    __tablename__ = "notifications"
    
    id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
        comment="Primary key ID"
    )
    user_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey('users.id'),
        nullable=False,
        comment="Notification recipient"
    )
    type: Mapped[str] = mapped_column(
        Enum(
            'order_match', 'milestone', 'system', 'achievement', 'agent',
            name='notification_type'
        ),
        nullable=False,
        comment="Notification type"
    )
    title: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
        comment="Notification title"
    )
    message: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
        comment="Notification body/message"
    )
    related_entity_type: Mapped[Optional[str]] = mapped_column(
        String(50),
        nullable=True,
        comment="Related entity type: 'order', 'course', 'assignment'"
    )
    related_entity_id: Mapped[Optional[int]] = mapped_column(
        BigInteger,
        nullable=True,
        comment="ID of related entity"
    )
    read_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        comment="When notification was read"
    )
    
    # Relationships
    user: Mapped["User"] = relationship(
        "User",
        backref="notifications"
    )
    
    # Table indexes
    __table_args__ = (
        Index('ix_notifications_user_id', 'user_id'),
        Index('ix_notifications_read_at', 'read_at'),
        Index('ix_notifications_type', 'type'),
    )
