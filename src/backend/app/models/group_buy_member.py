"""
GroupBuyMember model for group buy membership tracking.
Records which users have joined which group buys.
"""
from datetime import datetime
from typing import TYPE_CHECKING, Optional

from sqlalchemy import (
    BigInteger, DateTime, Enum, ForeignKey, Index, String, UniqueConstraint
)
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.models.base import Base


if TYPE_CHECKING:
    from app.models.user import User
    from app.models.group_buy import GroupBuy


class GroupBuyMember(Base):
    """
    GroupBuyMember model representing a user's membership in a group buy.
    
    Tracks the role (leader/member), join time, and membership status.
    """
    
    __tablename__ = "group_buy_members"
    
    id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
        comment="Primary key ID"
    )
    group_buy_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey('group_buys.id', ondelete='CASCADE'),
        nullable=False,
        comment="Group buy this member belongs to"
    )
    user_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey('users.id'),
        nullable=False,
        comment="User who joined the group buy"
    )
    role: Mapped[str] = mapped_column(
        Enum('leader', 'member', name='group_buy_member_role'),
        nullable=False,
        default='member',
        comment="Member role: leader or member"
    )
    joined_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
        comment="When the user joined"
    )
    status: Mapped[str] = mapped_column(
        Enum('active', 'withdrawn', name='group_buy_member_status'),
        nullable=False,
        default='active',
        comment="Membership status"
    )
    
    # Relationships
    group_buy: Mapped["GroupBuy"] = relationship(
        "GroupBuy",
        back_populates="members"
    )
    user: Mapped["User"] = relationship(
        "User",
        backref="group_buy_memberships"
    )
    
    # Table constraints and indexes
    __table_args__ = (
        UniqueConstraint('group_buy_id', 'user_id', name='uq_group_buy_user'),
        Index('ix_group_buy_members_group_buy_id', 'group_buy_id'),
        Index('ix_group_buy_members_user_id', 'user_id'),
        Index('ix_group_buy_members_status', 'status'),
    )
