"""
Payment service for managing transactions, escrow, and refunds.
"""
import logging
from datetime import datetime
from decimal import Decimal
from typing import Optional

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_
from sqlalchemy.orm import selectinload

from app.models.transaction import Transaction
from app.models.escrow_hold import EscrowHold
from app.models.refund import Refund
from app.models.group_buy import GroupBuy
from app.models.group_buy_member import GroupBuyMember
from app.models.order import Order
from app.models.assignment import Assignment, Milestone
from app.models.checkin import CheckIn
from app.schemas.payment import (
    TransactionCreate, TransactionWithEscrow, RefundRequest, RefundProcess,
    EscrowGroupBuySummary, EscrowReleaseCheck
)
from app.core.exceptions import (
    NotFoundException, ForbiddenException, ConflictException, ValidationException
)

logger = logging.getLogger(__name__)


class PaymentService:
    """Service for managing payments, escrow holds, and refunds."""
    
    # Platform fee rate (5%)
    PLATFORM_FEE_RATE = Decimal("0.05")
    
    # Default escrow release conditions
    DEFAULT_RELEASE_CONDITIONS = {
        "milestone_completion": True,
        "attendance_rate_threshold": 80  # percentage
    }
    
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def initiate_payment(
        self, 
        user_id: int, 
        data: TransactionCreate
    ) -> Transaction:
        """
        Initiate a new payment transaction.
        
        Creates Transaction with status='pending', calculates fee_amount as 5% of amount.
        In real system would call payment gateway; here just creates the record.
        
        Args:
            user_id: ID of the user making the payment
            data: Transaction creation data
            
        Returns:
            Transaction: The created transaction
            
        Raises:
            ValidationException: If neither group_buy_id nor order_id provided
            NotFoundException: If group_buy or order not found
        """
        # Validate that at least one reference is provided
        if not data.group_buy_id and not data.order_id:
            raise ValidationException("Either group_buy_id or order_id must be provided")
        
        # Validate references exist
        if data.group_buy_id:
            result = await self.db.execute(
                select(GroupBuy).where(GroupBuy.id == data.group_buy_id)
            )
            group_buy = result.scalar_one_or_none()
            if not group_buy:
                raise NotFoundException(f"Group buy {data.group_buy_id} not found")
        
        if data.order_id:
            result = await self.db.execute(
                select(Order).where(Order.id == data.order_id)
            )
            order = result.scalar_one_or_none()
            if not order:
                raise NotFoundException(f"Order {data.order_id} not found")
        
        # Calculate platform fee (5%)
        fee_amount = data.amount * self.PLATFORM_FEE_RATE
        
        # Create transaction
        transaction = Transaction(
            order_id=data.order_id,
            group_buy_id=data.group_buy_id,
            payer_id=user_id,
            amount=data.amount,
            fee_amount=fee_amount,
            payment_method=data.payment_method.value,
            status='pending'
        )
        
        self.db.add(transaction)
        await self.db.commit()
        await self.db.refresh(transaction)
        
        logger.info(f"Initiated payment transaction {transaction.id} for user {user_id}")
        return transaction
    
    async def confirm_payment(
        self, 
        transaction_id: int, 
        user_id: int
    ) -> Transaction:
        """
        Confirm a payment transaction.
        
        Marks Transaction status='paid', sets paid_at=now(). Creates EscrowHold
        with held_amount=transaction.amount, status='holding'. Updates 
        GroupBuy.payment_status to 'escrowed' if group_buy_id exists.
        Updates Order.total_paid += amount if order_id exists.
        
        Args:
            transaction_id: ID of the transaction to confirm
            user_id: ID of the user confirming (must be payer)
            
        Returns:
            Transaction: The updated transaction
            
        Raises:
            NotFoundException: If transaction not found
            ForbiddenException: If user is not the payer
            ConflictException: If transaction already paid
        """
        # Get transaction
        result = await self.db.execute(
            select(Transaction).where(Transaction.id == transaction_id)
        )
        transaction = result.scalar_one_or_none()
        
        if not transaction:
            raise NotFoundException(f"Transaction {transaction_id} not found")
        
        # Check user is payer
        if transaction.payer_id != user_id:
            raise ForbiddenException("Only the payer can confirm this transaction")
        
        # Check not already paid
        if transaction.status != 'pending':
            raise ConflictException(f"Transaction is already {transaction.status}")
        
        # Update transaction
        transaction.status = 'paid'
        transaction.paid_at = datetime.utcnow()
        
        # Create escrow hold
        escrow_hold = EscrowHold(
            transaction_id=transaction.id,
            held_amount=transaction.amount,
            release_conditions=self.DEFAULT_RELEASE_CONDITIONS.copy(),
            status='holding'
        )
        self.db.add(escrow_hold)
        
        # Update transaction status to escrow_held
        transaction.status = 'escrow_held'
        
        # Update GroupBuy if applicable
        if transaction.group_buy_id:
            result = await self.db.execute(
                select(GroupBuy).where(GroupBuy.id == transaction.group_buy_id)
            )
            group_buy = result.scalar_one_or_none()
            if group_buy:
                group_buy.payment_status = 'escrowed'
        
        # Update Order total_paid if applicable
        if transaction.order_id:
            result = await self.db.execute(
                select(Order).where(Order.id == transaction.order_id)
            )
            order = result.scalar_one_or_none()
            if order:
                order.total_paid = order.total_paid + transaction.amount
        
        await self.db.commit()
        await self.db.refresh(transaction)
        
        logger.info(f"Confirmed payment transaction {transaction_id}, created escrow hold")
        return transaction
    
    async def get_payment_status(
        self, 
        transaction_id: int
    ) -> TransactionWithEscrow:
        """
        Get transaction status with escrow details.
        
        Args:
            transaction_id: ID of the transaction
            
        Returns:
            TransactionWithEscrow: Transaction with escrow details
            
        Raises:
            NotFoundException: If transaction not found
        """
        result = await self.db.execute(
            select(Transaction)
            .options(selectinload(Transaction.escrow_hold))
            .where(Transaction.id == transaction_id)
        )
        transaction = result.scalar_one_or_none()
        
        if not transaction:
            raise NotFoundException(f"Transaction {transaction_id} not found")
        
        # Build response with escrow
        escrow_data = None
        if transaction.escrow_hold:
            escrow_data = {
                'id': transaction.escrow_hold.id,
                'transaction_id': transaction.escrow_hold.transaction_id,
                'held_amount': transaction.escrow_hold.held_amount,
                'release_conditions': transaction.escrow_hold.release_conditions,
                'scheduled_release_date': transaction.escrow_hold.scheduled_release_date,
                'actual_release_date': transaction.escrow_hold.actual_release_date,
                'status': transaction.escrow_hold.status
            }
        
        return TransactionWithEscrow(
            id=transaction.id,
            order_id=transaction.order_id,
            group_buy_id=transaction.group_buy_id,
            payer_id=transaction.payer_id,
            payee_id=transaction.payee_id,
            amount=transaction.amount,
            fee_amount=transaction.fee_amount,
            payment_method=transaction.payment_method,
            status=transaction.status,
            paid_at=transaction.paid_at,
            created_at=transaction.created_at,
            escrow=escrow_data
        )
    
    async def check_escrow_release(
        self, 
        group_buy_id: int
    ) -> EscrowReleaseCheck:
        """
        Check if escrow release conditions are met for a group buy.
        
        Evaluates release conditions: checks if all milestones are approved
        AND attendance rate >= threshold.
        
        Args:
            group_buy_id: ID of the group buy to check
            
        Returns:
            EscrowReleaseCheck: Eligibility status with conditions met details
            
        Raises:
            NotFoundException: If group buy not found
        """
        # Get group buy
        result = await self.db.execute(
            select(GroupBuy).where(GroupBuy.id == group_buy_id)
        )
        group_buy = result.scalar_one_or_none()
        
        if not group_buy:
            raise NotFoundException(f"Group buy {group_buy_id} not found")
        
        # Get all transactions for this group buy with escrow holds
        transactions_result = await self.db.execute(
            select(Transaction)
            .options(selectinload(Transaction.escrow_hold))
            .where(Transaction.group_buy_id == group_buy_id)
        )
        transactions = transactions_result.scalars().all()
        
        if not transactions:
            return EscrowReleaseCheck(
                eligible=False,
                conditions_met={},
                message="No transactions found for this group buy"
            )
        
        # Get escrow hold conditions (use first transaction's escrow)
        escrow_hold = None
        for txn in transactions:
            if txn.escrow_hold:
                escrow_hold = txn.escrow_hold
                break
        
        conditions = escrow_hold.release_conditions if escrow_hold else self.DEFAULT_RELEASE_CONDITIONS.copy()
        
        conditions_met = {}
        eligible = True
        messages = []
        
        # Check milestone completion if linked to order/assignment
        milestone_completion = conditions.get('milestone_completion', True)
        if milestone_completion and group_buy.order_id:
            # Get assignment for this order
            assignment_result = await self.db.execute(
                select(Assignment)
                .options(selectinload(Assignment.milestones))
                .where(Assignment.order_id == group_buy.order_id)
            )
            assignment = assignment_result.scalar_one_or_none()
            
            if assignment and assignment.milestones:
                all_approved = all(
                    m.status == 'approved' for m in assignment.milestones
                )
                conditions_met['milestone_completion'] = all_approved
                if not all_approved:
                    eligible = False
                    messages.append("Not all milestones are approved")
            else:
                conditions_met['milestone_completion'] = True
        else:
            conditions_met['milestone_completion'] = True
        
        # Check attendance rate
        threshold = conditions.get('attendance_rate_threshold', 80)
        
        # Get member count
        member_result = await self.db.execute(
            select(func.count(GroupBuyMember.id))
            .where(
                and_(
                    GroupBuyMember.group_buy_id == group_buy_id,
                    GroupBuyMember.status == 'active'
                )
            )
        )
        member_count = member_result.scalar() or 1
        
        # Get verified check-ins for this group buy
        checkin_result = await self.db.execute(
            select(func.count(CheckIn.id))
            .where(
                and_(
                    CheckIn.group_buy_id == group_buy_id,
                    CheckIn.status == 'verified'
                )
            )
        )
        verified_checkins = checkin_result.scalar() or 0
        
        # Calculate attendance rate (simplified - in real system would be more complex)
        # Using verified check-ins vs expected check-ins
        attendance_rate = min(100, (verified_checkins / max(member_count, 1)) * 100)
        conditions_met['attendance_rate'] = attendance_rate
        conditions_met['attendance_rate_threshold'] = threshold
        
        if attendance_rate < threshold:
            eligible = False
            messages.append(f"Attendance rate {attendance_rate:.1f}% is below threshold {threshold}%")
        
        message = "All conditions met" if eligible else "; ".join(messages)
        
        return EscrowReleaseCheck(
            eligible=eligible,
            conditions_met=conditions_met,
            message=message
        )
    
    async def release_escrow(
        self, 
        transaction_id: int
    ) -> Transaction:
        """
        Release escrow for a transaction.
        
        Sets EscrowHold status='released', actual_release_date=now().
        Updates Transaction status='released'.
        Updates GroupBuy.payment_status='released'.
        
        Args:
            transaction_id: ID of the transaction
            
        Returns:
            Transaction: The updated transaction
            
        Raises:
            NotFoundException: If transaction or escrow not found
            ConflictException: If escrow not in holding status
        """
        # Get transaction with escrow
        result = await self.db.execute(
            select(Transaction)
            .options(selectinload(Transaction.escrow_hold))
            .where(Transaction.id == transaction_id)
        )
        transaction = result.scalar_one_or_none()
        
        if not transaction:
            raise NotFoundException(f"Transaction {transaction_id} not found")
        
        if not transaction.escrow_hold:
            raise NotFoundException(f"No escrow hold found for transaction {transaction_id}")
        
        escrow = transaction.escrow_hold
        
        if escrow.status not in ['holding', 'partially_released']:
            raise ConflictException(f"Escrow is already {escrow.status}")
        
        # Update escrow
        escrow.status = 'released'
        escrow.actual_release_date = datetime.utcnow()
        
        # Update transaction
        transaction.status = 'released'
        
        # Update GroupBuy if applicable
        if transaction.group_buy_id:
            result = await self.db.execute(
                select(GroupBuy).where(GroupBuy.id == transaction.group_buy_id)
            )
            group_buy = result.scalar_one_or_none()
            if group_buy:
                group_buy.payment_status = 'released'
        
        await self.db.commit()
        await self.db.refresh(transaction)
        
        logger.info(f"Released escrow for transaction {transaction_id}")
        return transaction
    
    async def partial_release_escrow(
        self, 
        transaction_id: int, 
        amount: Decimal
    ) -> Transaction:
        """
        Partially release escrow for a transaction.
        
        Reduces held_amount, sets status='partially_released'.
        
        Args:
            transaction_id: ID of the transaction
            amount: Amount to release
            
        Returns:
            Transaction: The updated transaction
            
        Raises:
            NotFoundException: If transaction or escrow not found
            ValidationException: If amount exceeds held amount
            ConflictException: If escrow not in holding status
        """
        # Get transaction with escrow
        result = await self.db.execute(
            select(Transaction)
            .options(selectinload(Transaction.escrow_hold))
            .where(Transaction.id == transaction_id)
        )
        transaction = result.scalar_one_or_none()
        
        if not transaction:
            raise NotFoundException(f"Transaction {transaction_id} not found")
        
        if not transaction.escrow_hold:
            raise NotFoundException(f"No escrow hold found for transaction {transaction_id}")
        
        escrow = transaction.escrow_hold
        
        if escrow.status not in ['holding', 'partially_released']:
            raise ConflictException(f"Escrow is already {escrow.status}")
        
        if amount > escrow.held_amount:
            raise ValidationException(f"Release amount {amount} exceeds held amount {escrow.held_amount}")
        
        # Update escrow
        escrow.held_amount = escrow.held_amount - amount
        escrow.status = 'partially_released'
        
        await self.db.commit()
        await self.db.refresh(transaction)
        
        logger.info(f"Partial release of {amount} for transaction {transaction_id}")
        return transaction
    
    async def request_refund(
        self, 
        transaction_id: int, 
        user_id: int, 
        data: RefundRequest
    ) -> Refund:
        """
        Request a refund for a transaction.
        
        Creates Refund record (status=pending).
        Amount defaults to transaction.amount if not specified.
        
        Args:
            transaction_id: ID of the transaction
            user_id: ID of the user requesting refund
            data: Refund request data
            
        Returns:
            Refund: The created refund request
            
        Raises:
            NotFoundException: If transaction not found
            ForbiddenException: If user is not the payer
            ConflictException: If transaction not in refundable state
        """
        # Get transaction
        result = await self.db.execute(
            select(Transaction).where(Transaction.id == transaction_id)
        )
        transaction = result.scalar_one_or_none()
        
        if not transaction:
            raise NotFoundException(f"Transaction {transaction_id} not found")
        
        # Check user is payer
        if transaction.payer_id != user_id:
            raise ForbiddenException("Only the payer can request a refund")
        
        # Check transaction is refundable
        if transaction.status not in ['paid', 'escrow_held']:
            raise ConflictException(f"Transaction with status '{transaction.status}' cannot be refunded")
        
        # Check for existing pending refund
        existing_refund = await self.db.execute(
            select(Refund).where(
                and_(
                    Refund.transaction_id == transaction_id,
                    Refund.status == 'pending'
                )
            )
        )
        if existing_refund.scalar_one_or_none():
            raise ConflictException("A pending refund request already exists for this transaction")
        
        # Determine refund amount
        refund_amount = data.amount if data.amount else transaction.amount
        
        if refund_amount > transaction.amount:
            raise ValidationException(f"Refund amount {refund_amount} exceeds transaction amount {transaction.amount}")
        
        # Create refund
        refund = Refund(
            transaction_id=transaction_id,
            requested_by=user_id,
            reason=data.reason,
            amount=refund_amount,
            status='pending'
        )
        
        self.db.add(refund)
        await self.db.commit()
        await self.db.refresh(refund)
        
        logger.info(f"Refund request {refund.id} created for transaction {transaction_id}")
        return refund
    
    async def process_refund(
        self, 
        refund_id: int, 
        data: RefundProcess
    ) -> Refund:
        """
        Process a refund request (admin only).
        
        If approved, updates Transaction status='refunded', 
        GroupBuy.payment_status='refunded'. Sets processed_at.
        
        Args:
            refund_id: ID of the refund request
            data: Refund processing data
            
        Returns:
            Refund: The processed refund
            
        Raises:
            NotFoundException: If refund not found
            ValidationException: If status invalid
            ConflictException: If refund already processed
        """
        # Get refund with transaction
        result = await self.db.execute(
            select(Refund)
            .options(selectinload(Refund.transaction))
            .where(Refund.id == refund_id)
        )
        refund = result.scalar_one_or_none()
        
        if not refund:
            raise NotFoundException(f"Refund {refund_id} not found")
        
        # Validate status
        if data.status not in ['approved', 'rejected']:
            raise ValidationException("Status must be 'approved' or 'rejected'")
        
        # Check not already processed
        if refund.status != 'pending':
            raise ConflictException(f"Refund is already {refund.status}")
        
        # Update refund
        refund.status = data.status
        refund.admin_notes = data.admin_notes
        refund.processed_at = datetime.utcnow()
        
        # If approved, update transaction and related entities
        if data.status == 'approved':
            transaction = refund.transaction
            transaction.status = 'refunded'
            
            # Update escrow if exists
            if transaction.escrow_hold:
                transaction.escrow_hold.status = 'refunded'
            
            # Update GroupBuy if applicable
            if transaction.group_buy_id:
                gb_result = await self.db.execute(
                    select(GroupBuy).where(GroupBuy.id == transaction.group_buy_id)
                )
                group_buy = gb_result.scalar_one_or_none()
                if group_buy:
                    group_buy.payment_status = 'refunded'
        
        await self.db.commit()
        await self.db.refresh(refund)
        
        logger.info(f"Refund {refund_id} {data.status}")
        return refund
    
    async def get_user_transactions(
        self, 
        user_id: int, 
        status: Optional[str] = None,
        skip: int = 0, 
        limit: int = 20
    ) -> tuple[list, int]:
        """
        Get paginated list of user's transactions.
        
        Args:
            user_id: ID of the user
            status: Optional status filter
            skip: Number of records to skip
            limit: Maximum number of records to return
            
        Returns:
            tuple: (list of TransactionWithEscrow, total count)
        """
        # Build query
        query = (
            select(Transaction)
            .options(selectinload(Transaction.escrow_hold))
            .where(Transaction.payer_id == user_id)
        )
        
        if status:
            query = query.where(Transaction.status == status)
        
        query = query.order_by(Transaction.created_at.desc())
        
        # Get total count
        count_query = select(func.count()).select_from(query.subquery())
        total_result = await self.db.execute(count_query)
        total = total_result.scalar()
        
        # Apply pagination
        query = query.offset(skip).limit(limit)
        
        result = await self.db.execute(query)
        transactions = result.scalars().all()
        
        # Build response
        items = []
        for txn in transactions:
            escrow_data = None
            if txn.escrow_hold:
                escrow_data = {
                    'id': txn.escrow_hold.id,
                    'transaction_id': txn.escrow_hold.transaction_id,
                    'held_amount': txn.escrow_hold.held_amount,
                    'release_conditions': txn.escrow_hold.release_conditions,
                    'scheduled_release_date': txn.escrow_hold.scheduled_release_date,
                    'actual_release_date': txn.escrow_hold.actual_release_date,
                    'status': txn.escrow_hold.status
                }
            
            items.append(TransactionWithEscrow(
                id=txn.id,
                order_id=txn.order_id,
                group_buy_id=txn.group_buy_id,
                payer_id=txn.payer_id,
                payee_id=txn.payee_id,
                amount=txn.amount,
                fee_amount=txn.fee_amount,
                payment_method=txn.payment_method,
                status=txn.status,
                paid_at=txn.paid_at,
                created_at=txn.created_at,
                escrow=escrow_data
            ))
        
        return items, total
    
    async def get_escrow_summary(
        self, 
        group_buy_id: int
    ) -> EscrowGroupBuySummary:
        """
        Get aggregated escrow summary for a group buy.
        
        Returns total held across all member transactions.
        
        Args:
            group_buy_id: ID of the group buy
            
        Returns:
            EscrowGroupBuySummary: Aggregated escrow info
            
        Raises:
            NotFoundException: If group buy not found
        """
        # Get group buy
        result = await self.db.execute(
            select(GroupBuy).where(GroupBuy.id == group_buy_id)
        )
        group_buy = result.scalar_one_or_none()
        
        if not group_buy:
            raise NotFoundException(f"Group buy {group_buy_id} not found")
        
        # Get all transactions with escrow holds
        txn_result = await self.db.execute(
            select(Transaction)
            .options(selectinload(Transaction.escrow_hold))
            .where(Transaction.group_buy_id == group_buy_id)
        )
        transactions = txn_result.scalars().all()
        
        # Calculate totals
        total_held = Decimal("0")
        total_released = Decimal("0")
        release_conditions = None
        
        for txn in transactions:
            if txn.escrow_hold:
                if txn.escrow_hold.status in ['holding', 'partially_released']:
                    total_held += txn.escrow_hold.held_amount
                if txn.escrow_hold.status == 'released':
                    total_released += txn.amount
                if release_conditions is None:
                    release_conditions = txn.escrow_hold.release_conditions
        
        # Get member count
        member_result = await self.db.execute(
            select(func.count(GroupBuyMember.id))
            .where(
                and_(
                    GroupBuyMember.group_buy_id == group_buy_id,
                    GroupBuyMember.status == 'active'
                )
            )
        )
        member_count = member_result.scalar() or 0
        
        # Determine escrow status
        if not transactions:
            escrow_status = 'none'
        elif all(t.status == 'released' for t in transactions):
            escrow_status = 'all_released'
        elif any(t.status == 'refunded' for t in transactions):
            escrow_status = 'has_refunds'
        else:
            escrow_status = 'holding'
        
        return EscrowGroupBuySummary(
            group_buy_id=group_buy_id,
            total_held=total_held,
            total_released=total_released,
            member_count=member_count,
            release_conditions=release_conditions,
            status=escrow_status
        )
    
    async def calculate_leader_commission(
        self, 
        group_buy_id: int, 
        commission_rate: Decimal = Decimal("0.05")
    ) -> Decimal:
        """
        Calculate leader commission for a group buy.
        
        Returns total released amount * commission_rate.
        
        Args:
            group_buy_id: ID of the group buy
            commission_rate: Commission rate (default 5%)
            
        Returns:
            Decimal: Commission amount
            
        Raises:
            NotFoundException: If group buy not found
        """
        # Get group buy
        result = await self.db.execute(
            select(GroupBuy).where(GroupBuy.id == group_buy_id)
        )
        group_buy = result.scalar_one_or_none()
        
        if not group_buy:
            raise NotFoundException(f"Group buy {group_buy_id} not found")
        
        # Get total released amount
        txn_result = await self.db.execute(
            select(func.sum(Transaction.amount))
            .where(
                and_(
                    Transaction.group_buy_id == group_buy_id,
                    Transaction.status == 'released'
                )
            )
        )
        total_released = txn_result.scalar() or Decimal("0")
        
        commission = total_released * commission_rate
        
        return commission
