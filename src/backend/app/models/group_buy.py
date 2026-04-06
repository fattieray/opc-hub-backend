"""
GroupBuy model for collective service purchasing.
Enables multiple users to pool together for better pricing on services.
"""
from datetime import datetime
from typing import TYPE_CHECKING, Any, Optional

from sqlalchemy import (
    BigInteger, DateTime, Enum, ForeignKey, Index, Integer, JSON, String, Text
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.order import Order
    from app.models.group_buy_member import GroupBuyMember
    from app.models.group_buy_vote import GroupBuyVote


class GroupBuy(Base, TimestampMixin):
    """
    GroupBuy model representing a collective purchasing group.
    
    Members pool together to reach target member counts for tiered pricing.
    Status lifecycle: recruiting -> pending_vote -> matched -> in_progress -> completed/cancelled
    """
    
    __tablename__ = "group_buys"
    
    id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
        comment="Primary key ID"
    )
    leader_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey('users.id'),
        nullable=False,
        comment="The leader (团长) who started this group buy"
    )
    title: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
        comment="Group buy title"
    )
    description: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
        comment="Detailed description of the service being purchased"
    )
    category: Mapped[str] = mapped_column(
        String(50),
        nullable=False,
        comment="Service category, e.g., SEO优化, 社交媒体运营"
    )
    target_members: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        comment="Minimum members to activate (e.g., 10, 20, 50)"
    )
    current_members: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=0,
        comment="Current joined member count"
    )
    price_tiers: Mapped[Optional[list[dict[str, Any]]]] = mapped_column(
        JSON,
        nullable=True,
        comment='Price tiers, e.g., [{"count": 10, "price": 299}, {"count": 20, "price": 199}]'
    )
    status: Mapped[str] = mapped_column(
        Enum(
            'recruiting', 'pending_vote', 'matched', 
            'in_progress', 'completed', 'cancelled',
            name='group_buy_status'
        ),
        default='recruiting',
        comment="Group buy status in lifecycle"
    )
    deadline: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        nullable=False,
        comment="Deadline for recruiting members"
    )
    order_id: Mapped[Optional[int]] = mapped_column(
        BigInteger,
        ForeignKey('orders.id'),
        nullable=True,
        comment="Links to auto-generated order after target met"
    )
    skills_required: Mapped[Optional[list[str]]] = mapped_column(
        JSON,
        nullable=True,
        comment='List of required skill tags'
    )
    payment_status: Mapped[str] = mapped_column(
        Enum(
            'unpaid', 'paid', 'escrowed', 'released', 'refunded',
            name='group_buy_payment_status'
        ),
        default='unpaid',
        comment="Payment status for the group buy"
    )
    
    # Relationships
    leader: Mapped["User"] = relationship(
        "User",
        foreign_keys=[leader_id],
        backref="led_group_buys"
    )
    members: Mapped[list["GroupBuyMember"]] = relationship(  # type: ignore
        "GroupBuyMember",
        back_populates="group_buy",
        cascade="all, delete-orphan"
    )
    votes: Mapped[list["GroupBuyVote"]] = relationship(  # type: ignore
        "GroupBuyVote",
        back_populates="group_buy",
        cascade="all, delete-orphan"
    )
    order: Mapped[Optional["Order"]] = relationship(
        "Order",
        foreign_keys=[order_id],
        backref="group_buy"
    )
    
    # Table indexes
    __table_args__ = (
        Index('ix_group_buys_leader_id', 'leader_id'),
        Index('ix_group_buys_status', 'status'),
        Index('ix_group_buys_category', 'category'),
        Index('ix_group_buys_deadline', 'deadline'),
    )
