"""
Payments router for managing transactions, escrow, and refunds.
"""
import logging
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_

from app.core.database import get_db
from app.core.dependencies import (
    get_current_user,
    get_current_active_user,
    get_current_admin_user
)
from app.core.exceptions import (
    NotFoundException, ForbiddenException, ConflictException, ValidationException
)
from app.models.user import User
from app.models.group_buy_member import GroupBuyMember
from app.schemas.payment import (
    TransactionCreate,
    TransactionResponse,
    TransactionWithEscrow,
    TransactionListResponse,
    RefundRequest,
    RefundResponse,
    RefundProcess,
    EscrowGroupBuySummary,
    EscrowReleaseCheck
)
from app.schemas.common import SuccessResponse
from app.services.payment_service import PaymentService

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/payments", tags=["payments"])


def get_payment_service(db: AsyncSession = Depends(get_db)) -> PaymentService:
    """Dependency to get PaymentService instance."""
    return PaymentService(db)


@router.post("/initiate", response_model=TransactionResponse, status_code=status.HTTP_201_CREATED)
async def initiate_payment(
    data: TransactionCreate,
    current_user: User = Depends(get_current_active_user),
    service: PaymentService = Depends(get_payment_service)
):
    """
    Initiate a new payment transaction.
    
    Creates a pending transaction. In production, this would integrate
    with a payment gateway (WeChat Pay, Alipay, etc).
    
    Requires authentication.
    """
    transaction = await service.initiate_payment(
        user_id=current_user.id,
        data=data
    )
    
    return transaction


@router.post("/{transaction_id}/confirm", response_model=TransactionResponse)
async def confirm_payment(
    transaction_id: int,
    current_user: User = Depends(get_current_active_user),
    service: PaymentService = Depends(get_payment_service)
):
    """
    Confirm a payment transaction.
    
    Marks the transaction as paid and creates an escrow hold.
    Only the payer can confirm the transaction.
    
    Requires authentication (payer only).
    """
    transaction = await service.confirm_payment(
        transaction_id=transaction_id,
        user_id=current_user.id
    )
    
    return transaction


@router.get("/{transaction_id}", response_model=TransactionWithEscrow)
async def get_payment_status(
    transaction_id: int,
    current_user: User = Depends(get_current_user),
    service: PaymentService = Depends(get_payment_service)
):
    """
    Get transaction status with escrow details.
    
    Returns transaction information including escrow hold details if applicable.
    
    Requires authentication.
    """
    # Get the transaction to verify access
    payment_status = await service.get_payment_status(transaction_id)
    
    # Optionally verify user has access to this transaction
    # (payer, payee, or admin)
    
    return payment_status


@router.get("/my", response_model=TransactionListResponse)
async def get_my_transactions(
    status_filter: Optional[str] = Query(None, alias="status", description="Filter by status"),
    skip: int = Query(0, ge=0, description="Number of records to skip"),
    limit: int = Query(20, ge=1, le=100, description="Maximum records to return"),
    current_user: User = Depends(get_current_user),
    service: PaymentService = Depends(get_payment_service)
):
    """
    Get current user's transactions.
    
    Returns paginated list of user's transactions with optional status filter.
    
    Requires authentication.
    """
    items, total = await service.get_user_transactions(
        user_id=current_user.id,
        status=status_filter,
        skip=skip,
        limit=limit
    )
    
    return TransactionListResponse(
        items=items,
        total=total,
        skip=skip,
        limit=limit
    )


@router.post("/{transaction_id}/refund", response_model=RefundResponse, status_code=status.HTTP_201_CREATED)
async def request_refund(
    transaction_id: int,
    data: RefundRequest,
    current_user: User = Depends(get_current_active_user),
    service: PaymentService = Depends(get_payment_service)
):
    """
    Request a refund for a transaction.
    
    Creates a pending refund request. Only the payer can request a refund.
    
    Requires authentication (payer only).
    """
    refund = await service.request_refund(
        transaction_id=transaction_id,
        user_id=current_user.id,
        data=data
    )
    
    return refund


@router.put("/refund/{refund_id}", response_model=RefundResponse)
async def process_refund(
    refund_id: int,
    data: RefundProcess,
    current_user: User = Depends(get_current_admin_user),
    service: PaymentService = Depends(get_payment_service)
):
    """
    Process a refund request.
    
    Approves or rejects a pending refund request.
    If approved, updates transaction status to refunded.
    
    Requires admin role.
    """
    refund = await service.process_refund(
        refund_id=refund_id,
        data=data
    )
    
    return refund


@router.get("/escrow/{group_buy_id}", response_model=EscrowGroupBuySummary)
async def get_escrow_summary(
    group_buy_id: int,
    current_user: User = Depends(get_current_user),
    service: PaymentService = Depends(get_payment_service),
    db: AsyncSession = Depends(get_db)
):
    """
    Get escrow summary for a group buy.
    
    Returns aggregated escrow information including total held and released amounts.
    Only group buy members can view escrow summary.
    
    Requires authentication (member only).
    """
    # Verify user is a member of the group buy
    member_result = await db.execute(
        select(GroupBuyMember).where(
            and_(
                GroupBuyMember.group_buy_id == group_buy_id,
                GroupBuyMember.user_id == current_user.id,
                GroupBuyMember.status == 'active'
            )
        )
    )
    if not member_result.scalar_one_or_none():
        raise ForbiddenException("Only group members can view escrow summary")
    
    summary = await service.get_escrow_summary(group_buy_id=group_buy_id)
    
    return summary


@router.get("/escrow/{group_buy_id}/check-release", response_model=EscrowReleaseCheck)
async def check_escrow_release(
    group_buy_id: int,
    current_user: User = Depends(get_current_user),
    service: PaymentService = Depends(get_payment_service),
    db: AsyncSession = Depends(get_db)
):
    """
    Check if escrow release conditions are met for a group buy.
    
    Evaluates milestone completion and attendance rate thresholds.
    Only group buy members can check release conditions.
    
    Requires authentication (member only).
    """
    # Verify user is a member of the group buy
    member_result = await db.execute(
        select(GroupBuyMember).where(
            and_(
                GroupBuyMember.group_buy_id == group_buy_id,
                GroupBuyMember.user_id == current_user.id,
                GroupBuyMember.status == 'active'
            )
        )
    )
    if not member_result.scalar_one_or_none():
        raise ForbiddenException("Only group members can check escrow release")
    
    check_result = await service.check_escrow_release(group_buy_id=group_buy_id)
    
    return check_result


@router.post("/escrow/{transaction_id}/release", response_model=TransactionResponse)
async def release_escrow(
    transaction_id: int,
    current_user: User = Depends(get_current_admin_user),
    service: PaymentService = Depends(get_payment_service)
):
    """
    Release escrow for a transaction.
    
    Releases held funds to the payee.
    
    Requires admin role (for now, could be expanded to automated release).
    """
    transaction = await service.release_escrow(transaction_id=transaction_id)
    
    return transaction


@router.post("/escrow/{transaction_id}/partial-release", response_model=TransactionResponse)
async def partial_release_escrow(
    transaction_id: int,
    amount: float = Query(..., gt=0, description="Amount to release"),
    current_user: User = Depends(get_current_admin_user),
    service: PaymentService = Depends(get_payment_service)
):
    """
    Partially release escrow for a transaction.
    
    Releases a portion of held funds (for per-milestone releases).
    
    Requires admin role.
    """
    from decimal import Decimal
    
    transaction = await service.partial_release_escrow(
        transaction_id=transaction_id,
        amount=Decimal(str(amount))
    )
    
    return transaction
