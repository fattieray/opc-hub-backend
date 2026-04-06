"""
Payment and escrow schemas for request/response models.
"""
from decimal import Decimal
from datetime import datetime
from typing import Optional, List
from enum import Enum
from pydantic import BaseModel, ConfigDict


class PaymentMethodEnum(str, Enum):
    """Payment method options."""
    wechat_pay = "wechat_pay"
    alipay = "alipay"
    balance = "balance"


class TransactionCreate(BaseModel):
    """Request model for initiating a payment."""
    group_buy_id: Optional[int] = None
    order_id: Optional[int] = None
    amount: Decimal
    payment_method: PaymentMethodEnum = PaymentMethodEnum.wechat_pay


class TransactionResponse(BaseModel):
    """Response model for transaction data."""
    id: int
    order_id: Optional[int] = None
    group_buy_id: Optional[int] = None
    payer_id: int
    payee_id: Optional[int] = None
    amount: Decimal
    fee_amount: Decimal
    payment_method: str
    status: str
    paid_at: Optional[datetime] = None
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


class EscrowDetail(BaseModel):
    """Response model for escrow hold details."""
    id: int
    transaction_id: int
    held_amount: Decimal
    release_conditions: Optional[dict] = None
    scheduled_release_date: Optional[datetime] = None
    actual_release_date: Optional[datetime] = None
    status: str
    
    model_config = ConfigDict(from_attributes=True)


class TransactionWithEscrow(TransactionResponse):
    """Transaction response with escrow details included."""
    escrow: Optional[EscrowDetail] = None


class RefundRequest(BaseModel):
    """Request model for initiating a refund."""
    reason: str
    amount: Optional[Decimal] = None  # defaults to full transaction amount


class RefundResponse(BaseModel):
    """Response model for refund data."""
    id: int
    transaction_id: int
    requested_by: int
    reason: str
    amount: Decimal
    status: str
    admin_notes: Optional[str] = None
    requested_at: datetime
    processed_at: Optional[datetime] = None
    
    model_config = ConfigDict(from_attributes=True)


class RefundProcess(BaseModel):
    """Request model for processing a refund (admin)."""
    status: str  # approved or rejected
    admin_notes: Optional[str] = None


class PaymentSummary(BaseModel):
    """Summary of payment statistics for a user."""
    total_paid: Decimal
    total_escrowed: Decimal
    total_released: Decimal
    total_refunded: Decimal
    transaction_count: int


class EscrowGroupBuySummary(BaseModel):
    """Aggregated escrow summary for a group buy."""
    group_buy_id: int
    total_held: Decimal
    total_released: Decimal
    member_count: int
    release_conditions: Optional[dict] = None
    status: str


class TransactionListResponse(BaseModel):
    """Paginated list response for transactions."""
    items: List[TransactionWithEscrow]
    total: int
    skip: int
    limit: int


class EscrowReleaseCheck(BaseModel):
    """Response model for escrow release eligibility check."""
    eligible: bool
    conditions_met: dict
    message: str
