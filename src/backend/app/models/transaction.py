"""
Transaction model for payment and escrow management.
Handles all payment transactions including orders and group buys.
"""
from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING, Optional

from sqlalchemy import (
    BigInteger, DateTime, Enum, ForeignKey, Index, Numeric, String
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.order import Order
    from app.models.group_buy import GroupBuy
    from app.models.escrow_hold import EscrowHold
    from app.models.refund import Refund


class Transaction(Base, TimestampMixin):
    """
    Transaction model representing payment transactions.
    
    Supports payments for orders and group buys with escrow functionality.
    Status lifecycle: pending -> paid -> escrow_held -> released/refunded/failed
    """
    
    __tablename__ = "transactions"
    
    id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
        comment="Primary key ID"
    )
    order_id: Mapped[Optional[int]] = mapped_column(
        BigInteger,
        ForeignKey('orders.id'),
        nullable=True,
        comment="Links to order if payment is for an order"
    )
    group_buy_id: Mapped[Optional[int]] = mapped_column(
        BigInteger,
        ForeignKey('group_buys.id'),
        nullable=True,
        comment="Links to group buy if payment is for a group buy"
    )
    payer_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey('users.id'),
        nullable=False,
        comment="User who made the payment"
    )
    payee_id: Mapped[Optional[int]] = mapped_column(
        BigInteger,
        ForeignKey('users.id'),
        nullable=True,
        comment="User receiving payment (set when instructor assigned)"
    )
    amount: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        nullable=False,
        comment="Transaction amount"
    )
    fee_amount: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        nullable=False,
        default=Decimal("0"),
        comment="Platform fee amount"
    )
    payment_method: Mapped[str] = mapped_column(
        Enum('wechat_pay', 'alipay', 'balance', name='payment_method'),
        nullable=False,
        comment="Payment method used"
    )
    status: Mapped[str] = mapped_column(
        Enum(
            'pending', 'paid', 'escrow_held', 
            'released', 'refunded', 'failed',
            name='transaction_status'
        ),
        default='pending',
        comment="Transaction status in lifecycle"
    )
    paid_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        comment="When payment was completed"
    )
    
    # Relationships
    order: Mapped[Optional["Order"]] = relationship(
        "Order",
        foreign_keys=[order_id],
        backref="transactions"
    )
    group_buy: Mapped[Optional["GroupBuy"]] = relationship(
        "GroupBuy",
        foreign_keys=[group_buy_id],
        backref="transactions"
    )
    payer: Mapped["User"] = relationship(
        "User",
        foreign_keys=[payer_id],
        backref="paid_transactions"
    )
    payee: Mapped[Optional["User"]] = relationship(
        "User",
        foreign_keys=[payee_id],
        backref="received_transactions"
    )
    escrow_hold: Mapped[Optional["EscrowHold"]] = relationship(
        "EscrowHold",
        back_populates="transaction",
        uselist=False
    )
    refunds: Mapped[list["Refund"]] = relationship(  # type: ignore
        "Refund",
        back_populates="transaction",
        cascade="all, delete-orphan"
    )
    
    # Table indexes
    __table_args__ = (
        Index('ix_transactions_payer_id', 'payer_id'),
        Index('ix_transactions_payee_id', 'payee_id'),
        Index('ix_transactions_order_id', 'order_id'),
        Index('ix_transactions_group_buy_id', 'group_buy_id'),
        Index('ix_transactions_status', 'status'),
    )
