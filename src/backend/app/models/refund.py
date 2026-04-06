"""
Refund model for handling payment refunds.
Manages refund requests, approvals, and processing.
"""
from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING, Optional

from sqlalchemy import (
    BigInteger, DateTime, Enum, ForeignKey, Index, Numeric, Text
)
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.models.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.transaction import Transaction


class Refund(Base, TimestampMixin):
    """
    Refund model representing refund requests and processing.
    
    Handles the full refund lifecycle from request to processing.
    Status lifecycle: pending -> approved/rejected -> processed
    """
    
    __tablename__ = "refunds"
    
    id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
        comment="Primary key ID"
    )
    transaction_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey('transactions.id'),
        nullable=False,
        comment="Links to the original transaction"
    )
    requested_by: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey('users.id'),
        nullable=False,
        comment="User who requested the refund"
    )
    reason: Mapped[str] = mapped_column(
        Text,
        nullable=False,
        comment="Reason for the refund request"
    )
    amount: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        nullable=False,
        comment="Refund amount"
    )
    status: Mapped[str] = mapped_column(
        Enum(
            'pending', 'approved', 'rejected', 'processed',
            name='refund_status'
        ),
        default='pending',
        comment="Refund status in lifecycle"
    )
    admin_notes: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
        comment="Admin notes on refund decision"
    )
    requested_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
        comment="When refund was requested"
    )
    processed_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        comment="When refund was processed"
    )
    
    # Relationships
    transaction: Mapped["Transaction"] = relationship(
        "Transaction",
        back_populates="refunds"
    )
    requester: Mapped["User"] = relationship(
        "User",
        foreign_keys=[requested_by],
        backref="requested_refunds"
    )
    
    # Table indexes
    __table_args__ = (
        Index('ix_refunds_transaction_id', 'transaction_id'),
        Index('ix_refunds_requested_by', 'requested_by'),
        Index('ix_refunds_status', 'status'),
        Index('ix_refunds_requested_at', 'requested_at'),
    )
