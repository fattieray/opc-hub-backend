"""
EscrowHold model for holding funds during service delivery.
Ensures payment security by holding funds until conditions are met.
"""
from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING, Any, Optional

from sqlalchemy import (
    BigInteger, DateTime, Enum, ForeignKey, Index, Numeric, JSON
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.models.transaction import Transaction


class EscrowHold(Base, TimestampMixin):
    """
    EscrowHold model representing funds held in escrow.
    
    Holds payment funds until release conditions are met, providing
    security for both payers and service providers.
    Status lifecycle: holding -> partially_released -> released/refunded
    """
    
    __tablename__ = "escrow_holds"
    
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
        unique=True,
        comment="Links to the transaction being held"
    )
    held_amount: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        nullable=False,
        comment="Amount held in escrow"
    )
    release_conditions: Mapped[Optional[dict[str, Any]]] = mapped_column(
        JSON,
        nullable=True,
        comment='Conditions for release, e.g., {"milestone_completion": true, "attendance_rate_threshold": 0.8}'
    )
    scheduled_release_date: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        comment="Scheduled date for automatic release"
    )
    actual_release_date: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        comment="Actual date when funds were released"
    )
    status: Mapped[str] = mapped_column(
        Enum(
            'holding', 'partially_released', 'released', 'refunded',
            name='escrow_status'
        ),
        default='holding',
        comment="Escrow hold status"
    )
    
    # Relationships
    transaction: Mapped["Transaction"] = relationship(
        "Transaction",
        back_populates="escrow_hold"
    )
    
    # Table indexes
    __table_args__ = (
        Index('ix_escrow_holds_transaction_id', 'transaction_id'),
        Index('ix_escrow_holds_status', 'status'),
        Index('ix_escrow_holds_scheduled_release_date', 'scheduled_release_date'),
    )
