"""
Application model for OPC users applying to orders.
Manages proposals, match scores, and application status.
"""
from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING, Any, Optional

from sqlalchemy import (
    BigInteger, DateTime, Enum, ForeignKey, Index, Integer, JSON, Numeric, Text, UniqueConstraint
)
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.models.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.order import Order


class Application(Base, TimestampMixin):
    """
    Application model representing an OPC user's proposal to an order.
    
    Contains proposal details, proposed terms, and match scoring from PM Agent.
    """
    
    __tablename__ = "applications"
    
    id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
        comment="Primary key ID"
    )
    order_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey('orders.id'),
        nullable=False,
        comment="Order being applied to"
    )
    opc_user_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey('users.id'),
        nullable=False,
        comment="OPC user applying"
    )
    proposal_text: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
        comment="Proposal description"
    )
    timeline_proposed: Mapped[Optional[int]] = mapped_column(
        Integer,
        nullable=True,
        comment="Proposed timeline in days"
    )
    budget_proposed: Mapped[Optional[Decimal]] = mapped_column(
        Numeric(10, 2),
        nullable=True,
        comment="Proposed budget"
    )
    experience_refs: Mapped[Optional[list[dict[str, Any]]]] = mapped_column(
        JSON,
        nullable=True,
        comment="References to relevant experience"
    )
    status: Mapped[str] = mapped_column(
        Enum('pending', 'accepted', 'rejected', 'withdrawn', name='application_status'),
        default='pending',
        comment="Application status"
    )
    match_score: Mapped[Optional[Decimal]] = mapped_column(
        Numeric(5, 2),
        nullable=True,
        comment="Match score from PM Agent (0-100)"
    )
    applied_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        comment="Application timestamp"
    )
    
    # Relationships
    order: Mapped["Order"] = relationship(
        "Order",
        back_populates="applications"
    )
    opc: Mapped["User"] = relationship(
        "User",
        backref="applications"
    )
    
    # Table constraints and indexes
    __table_args__ = (
        UniqueConstraint('order_id', 'opc_user_id', name='uq_order_opc'),
        Index('ix_applications_order_id', 'order_id'),
        Index('ix_applications_opc_user_id', 'opc_user_id'),
        Index('ix_applications_status', 'status'),
    )
