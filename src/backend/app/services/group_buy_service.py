"""
Group buy service for managing collective purchasing groups.
"""
import logging
from datetime import datetime
from typing import Optional

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_
from sqlalchemy.orm import selectinload

from app.models.group_buy import GroupBuy
from app.models.group_buy_member import GroupBuyMember
from app.models.group_buy_vote import GroupBuyVote
from app.models.user import User
from app.models.order import Order
from app.models.assignment import Assignment
from app.schemas.group_buy import GroupBuyCreate
from app.core.exceptions import NotFoundException, ForbiddenException, ConflictException, ValidationException

logger = logging.getLogger(__name__)


class GroupBuyService:
    """Service for managing group buys, memberships, and voting."""
    
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def create_group_buy(self, leader_id: int, data: GroupBuyCreate) -> GroupBuy:
        """Create a new group buy.
        
        Auto-adds leader as member with role='leader', sets current_members=1.
        """
        # Create group buy
        group_buy = GroupBuy(
            leader_id=leader_id,
            title=data.title,
            description=data.description,
            category=data.category,
            target_members=data.target_members,
            current_members=1,  # Leader is first member
            price_tiers=[tier.model_dump() for tier in data.price_tiers],
            status='recruiting',
            deadline=data.deadline,
            skills_required=data.skills_required
        )
        self.db.add(group_buy)
        await self.db.flush()  # Get group_buy ID
        
        # Add leader as member
        leader_member = GroupBuyMember(
            group_buy_id=group_buy.id,
            user_id=leader_id,
            role='leader',
            status='active'
        )
        self.db.add(leader_member)
        
        await self.db.commit()
        await self.db.refresh(group_buy)
        logger.info(f"Created group buy {group_buy.id} by leader {leader_id}")
        return group_buy
    
    async def get_group_buys(
        self, 
        status: Optional[str] = None, 
        category: Optional[str] = None,
        page: int = 1,
        page_size: int = 20
    ) -> tuple[list, int]:
        """List group buys with filters and pagination.
        
        Includes leader info via join.
        """
        # Build base query with leader relationship
        query = select(GroupBuy).options(
            selectinload(GroupBuy.leader)
        )
        
        # Apply filters
        if status:
            query = query.where(GroupBuy.status == status)
        
        if category:
            query = query.where(GroupBuy.category == category)
        
        # Order by created_at desc
        query = query.order_by(GroupBuy.created_at.desc())
        
        # Get total count
        count_query = select(func.count()).select_from(query.subquery())
        total_result = await self.db.execute(count_query)
        total = total_result.scalar()
        
        # Apply pagination
        offset = (page - 1) * page_size
        query = query.offset(offset).limit(page_size)
        
        result = await self.db.execute(query)
        group_buys = result.scalars().all()
        
        # Build response items with leader info
        items = []
        for gb in group_buys:
            leader = gb.leader
            item = {
                'id': gb.id,
                'leader_id': gb.leader_id,
                'title': gb.title,
                'description': gb.description,
                'category': gb.category,
                'target_members': gb.target_members,
                'current_members': gb.current_members,
                'price_tiers': gb.price_tiers,
                'status': gb.status,
                'deadline': gb.deadline,
                'skills_required': gb.skills_required,
                'order_id': gb.order_id,
                'leader': {
                    'id': leader.id,
                    'nickname': leader.name,
                    'avatar': leader.avatar_url
                } if leader else None,
                'created_at': gb.created_at,
                'updated_at': gb.updated_at
            }
            items.append(item)
        
        return items, total
    
    async def get_group_buy_detail(self, group_buy_id: int) -> dict:
        """Get full group buy detail with members."""
        result = await self.db.execute(
            select(GroupBuy)
            .options(
                selectinload(GroupBuy.leader),
                selectinload(GroupBuy.members).selectinload(GroupBuyMember.user)
            )
            .where(GroupBuy.id == group_buy_id)
        )
        group_buy = result.scalar_one_or_none()
        
        if not group_buy:
            raise NotFoundException(f"Group buy {group_buy_id} not found")
        
        leader = group_buy.leader
        
        # Build members list
        members = []
        for member in group_buy.members:
            user = member.user
            members.append({
                'user_id': member.user_id,
                'nickname': user.name if user else None,
                'avatar': user.avatar_url if user else None,
                'role': member.role,
                'joined_at': member.joined_at
            })
        
        # Get vote results if in pending_vote status
        vote_results = None
        if group_buy.status == 'pending_vote':
            vote_results = await self.get_vote_results(group_buy_id)
        
        return {
            'id': group_buy.id,
            'leader_id': group_buy.leader_id,
            'title': group_buy.title,
            'description': group_buy.description,
            'category': group_buy.category,
            'target_members': group_buy.target_members,
            'current_members': group_buy.current_members,
            'price_tiers': group_buy.price_tiers,
            'status': group_buy.status,
            'deadline': group_buy.deadline,
            'skills_required': group_buy.skills_required,
            'order_id': group_buy.order_id,
            'leader': {
                'id': leader.id,
                'nickname': leader.name,
                'avatar': leader.avatar_url
            } if leader else None,
            'created_at': group_buy.created_at,
            'updated_at': group_buy.updated_at,
            'members': members,
            'vote_results': vote_results
        }
    
    async def join_group_buy(self, group_buy_id: int, user_id: int) -> GroupBuyMember:
        """Join a group buy.
        
        Increments current_members, checks if target reached.
        """
        # Check group buy exists and is recruiting
        result = await self.db.execute(
            select(GroupBuy).where(GroupBuy.id == group_buy_id)
        )
        group_buy = result.scalar_one_or_none()
        
        if not group_buy:
            raise NotFoundException(f"Group buy {group_buy_id} not found")
        
        if group_buy.status != 'recruiting':
            raise ValidationException(f"Group buy is not accepting members (status: {group_buy.status})")
        
        if group_buy.deadline < datetime.utcnow():
            raise ValidationException("Group buy deadline has passed")
        
        # Check if already a member
        existing = await self.db.execute(
            select(GroupBuyMember).where(
                and_(
                    GroupBuyMember.group_buy_id == group_buy_id,
                    GroupBuyMember.user_id == user_id
                )
            )
        )
        if existing.scalar_one_or_none():
            raise ConflictException("You are already a member of this group buy")
        
        # Create membership
        member = GroupBuyMember(
            group_buy_id=group_buy_id,
            user_id=user_id,
            role='member',
            status='active'
        )
        self.db.add(member)
        
        # Increment current_members
        group_buy.current_members += 1
        
        await self.db.flush()
        
        # Check if target reached
        if group_buy.current_members >= group_buy.target_members:
            await self.check_and_convert_to_order(group_buy_id)
        
        await self.db.commit()
        await self.db.refresh(member)
        logger.info(f"User {user_id} joined group buy {group_buy_id}")
        return member
    
    async def leave_group_buy(self, group_buy_id: int, user_id: int) -> None:
        """Leave a group buy.
        
        Leaders cannot leave. Decrements current_members.
        """
        # Get membership
        result = await self.db.execute(
            select(GroupBuyMember, GroupBuy)
            .join(GroupBuy, GroupBuyMember.group_buy_id == GroupBuy.id)
            .where(
                and_(
                    GroupBuyMember.group_buy_id == group_buy_id,
                    GroupBuyMember.user_id == user_id
                )
            )
        )
        row = result.one_or_none()
        
        if not row:
            raise NotFoundException("Membership not found")
        
        member, group_buy = row
        
        # Leaders cannot leave
        if member.role == 'leader':
            raise ForbiddenException("Group leader cannot leave")
        
        if group_buy.status != 'recruiting':
            raise ValidationException("Cannot leave group buy that is not in recruiting status")
        
        # Remove membership
        await self.db.delete(member)
        
        # Decrement current_members
        group_buy.current_members -= 1
        
        await self.db.commit()
        logger.info(f"User {user_id} left group buy {group_buy_id}")
    
    async def check_and_convert_to_order(self, group_buy_id: int) -> Optional[Order]:
        """Check if target reached and convert to order.
        
        If current_members >= target_members, creates Order in orders table,
        updates group_buy.order_id and status to 'pending_vote'.
        
        Also creates:
        - Transaction records for each active member (status='pending', triggers payment prompts)
        - Default CheckInRule for the group buy (weekly, 3 check-ins, warning penalty)
        """
        result = await self.db.execute(
            select(GroupBuy).where(GroupBuy.id == group_buy_id)
        )
        group_buy = result.scalar_one_or_none()
        
        if not group_buy:
            raise NotFoundException(f"Group buy {group_buy_id} not found")
        
        if group_buy.current_members < group_buy.target_members:
            return None
        
        # Calculate price from appropriate tier
        final_price = None
        if group_buy.price_tiers:
            # Find the tier that matches or is closest to current members
            sorted_tiers = sorted(group_buy.price_tiers, key=lambda x: x.get('count', 0))
            for tier in sorted_tiers:
                if group_buy.current_members >= tier.get('count', 0):
                    final_price = tier.get('price')
        
        # Create order
        order = Order(
            enterprise_id=group_buy.leader_id,  # Use leader as enterprise for now
            title=group_buy.title,
            description=group_buy.description,
            category=group_buy.category,
            budget_min=final_price,
            budget_max=final_price,
            skills_required=group_buy.skills_required,
            status='open',
            posted_at=datetime.utcnow(),
            deadline=group_buy.deadline
        )
        self.db.add(order)
        await self.db.flush()
        
        # Update group buy
        group_buy.order_id = order.id
        group_buy.status = 'pending_vote'
        
        # ===================================================================
        # INTEGRATION: Create Transaction records and CheckInRule after order conversion
        # ===================================================================
        try:
            # Lazy imports to avoid circular dependencies
            from decimal import Decimal
            from app.models.transaction import Transaction
            from app.models.checkin_rule import CheckInRule
            from app.models.group_buy_member import GroupBuyMember
            
            # Get all active members
            member_result = await self.db.execute(
                select(GroupBuyMember).where(
                    and_(
                        GroupBuyMember.group_buy_id == group_buy_id,
                        GroupBuyMember.status == 'active'
                    )
                )
            )
            members = member_result.scalars().all()
            
            # Create a Transaction record for each active member
            # This triggers payment prompts to members
            transaction_amount = Decimal(str(final_price)) if final_price else Decimal("0")
            for member in members:
                transaction = Transaction(
                    order_id=order.id,
                    group_buy_id=group_buy.id,
                    payer_id=member.user_id,
                    payee_id=None,  # Will be set when instructor is finalized
                    amount=transaction_amount,
                    fee_amount=transaction_amount * Decimal("0.05"),  # 5% platform fee
                    payment_method='wechat_pay',  # Default, user can change
                    status='pending'
                )
                self.db.add(transaction)
                logger.info(f"Created pending transaction for member {member.user_id} in group buy {group_buy_id}")
            
            # Create default CheckInRule for the group buy
            checkin_rule = CheckInRule(
                group_buy_id=group_buy.id,
                assignment_id=None,
                frequency='weekly',
                required_count_per_period=3,
                penalty_type='warning',
                is_active=True
            )
            self.db.add(checkin_rule)
            logger.info(f"Created default check-in rule for group buy {group_buy_id}")
            
        except Exception as e:
            # Log error but don't fail the main operation
            logger.error(f"Error creating transactions/checkin rule for group buy {group_buy_id}: {e}")
        # ===================================================================
        
        await self.db.commit()
        await self.db.refresh(order)
        logger.info(f"Group buy {group_buy_id} converted to order {order.id}")
        return order
    
    async def get_my_group_buys(
        self, 
        user_id: int, 
        page: int = 1, 
        page_size: int = 20
    ) -> tuple[list, int]:
        """Get user's group buys as leader or member."""
        # Get group buy IDs where user is a member
        member_query = (
            select(GroupBuyMember.group_buy_id)
            .where(GroupBuyMember.user_id == user_id)
        )
        member_result = await self.db.execute(member_query)
        group_buy_ids = [row[0] for row in member_result.all()]
        
        if not group_buy_ids:
            return [], 0
        
        # Get group buys with leader info
        query = (
            select(GroupBuy)
            .options(selectinload(GroupBuy.leader))
            .where(GroupBuy.id.in_(group_buy_ids))
            .order_by(GroupBuy.created_at.desc())
        )
        
        # Get total count
        count_query = select(func.count()).select_from(query.subquery())
        total_result = await self.db.execute(count_query)
        total = total_result.scalar()
        
        # Apply pagination
        offset = (page - 1) * page_size
        query = query.offset(offset).limit(page_size)
        
        result = await self.db.execute(query)
        group_buys = result.scalars().all()
        
        # Build response items
        items = []
        for gb in group_buys:
            leader = gb.leader
            items.append({
                'id': gb.id,
                'leader_id': gb.leader_id,
                'title': gb.title,
                'description': gb.description,
                'category': gb.category,
                'target_members': gb.target_members,
                'current_members': gb.current_members,
                'price_tiers': gb.price_tiers,
                'status': gb.status,
                'deadline': gb.deadline,
                'skills_required': gb.skills_required,
                'order_id': gb.order_id,
                'leader': {
                    'id': leader.id,
                    'nickname': leader.name,
                    'avatar': leader.avatar_url
                } if leader else None,
                'created_at': gb.created_at,
                'updated_at': gb.updated_at
            })
        
        return items, total
    
    async def vote_on_application(
        self, 
        group_buy_id: int, 
        user_id: int, 
        application_id: int, 
        vote: str
    ) -> GroupBuyVote:
        """Record a vote on an application.
        
        Returns updated tally.
        """
        # Validate vote value
        if vote not in ['approve', 'reject']:
            raise ValidationException("Vote must be 'approve' or 'reject'")
        
        # Check group buy exists and is in voting status
        result = await self.db.execute(
            select(GroupBuy).where(GroupBuy.id == group_buy_id)
        )
        group_buy = result.scalar_one_or_none()
        
        if not group_buy:
            raise NotFoundException(f"Group buy {group_buy_id} not found")
        
        if group_buy.status != 'pending_vote':
            raise ValidationException("Voting is not open for this group buy")
        
        # Check user is a member
        member_result = await self.db.execute(
            select(GroupBuyMember).where(
                and_(
                    GroupBuyMember.group_buy_id == group_buy_id,
                    GroupBuyMember.user_id == user_id,
                    GroupBuyMember.status == 'active'
                )
            )
        )
        if not member_result.scalar_one_or_none():
            raise ForbiddenException("Only group members can vote")
        
        # Check for existing vote
        existing_result = await self.db.execute(
            select(GroupBuyVote).where(
                and_(
                    GroupBuyVote.group_buy_id == group_buy_id,
                    GroupBuyVote.application_id == application_id,
                    GroupBuyVote.user_id == user_id
                )
            )
        )
        existing_vote = existing_result.scalar_one_or_none()
        
        if existing_vote:
            # Update existing vote
            existing_vote.vote = vote
            await self.db.commit()
            await self.db.refresh(existing_vote)
            logger.info(f"Updated vote by user {user_id} on application {application_id}")
            return existing_vote
        
        # Create new vote
        new_vote = GroupBuyVote(
            group_buy_id=group_buy_id,
            application_id=application_id,
            user_id=user_id,
            vote=vote
        )
        self.db.add(new_vote)
        await self.db.commit()
        await self.db.refresh(new_vote)
        logger.info(f"Created vote by user {user_id} on application {application_id}")
        return new_vote
    
    async def get_vote_results(self, group_buy_id: int) -> list:
        """Get vote tally per application."""
        # Check group buy exists
        result = await self.db.execute(
            select(GroupBuy).where(GroupBuy.id == group_buy_id)
        )
        if not result.scalar_one_or_none():
            raise NotFoundException(f"Group buy {group_buy_id} not found")
        
        # Get vote counts per application
        vote_query = (
            select(
                GroupBuyVote.application_id,
                GroupBuyVote.vote,
                func.count(GroupBuyVote.id).label('count')
            )
            .where(GroupBuyVote.group_buy_id == group_buy_id)
            .group_by(GroupBuyVote.application_id, GroupBuyVote.vote)
        )
        vote_result = await self.db.execute(vote_query)
        
        # Organize by application
        app_votes = {}
        for row in vote_result.all():
            app_id = row.application_id
            if app_id not in app_votes:
                app_votes[app_id] = {'approve': 0, 'reject': 0}
            app_votes[app_id][row.vote] = row.count
        
        # Build results
        results = []
        for app_id, counts in app_votes.items():
            results.append({
                'application_id': app_id,
                'approve_count': counts['approve'],
                'reject_count': counts['reject'],
                'total_votes': counts['approve'] + counts['reject']
            })
        
        return results
    
    async def finalize_instructor(self, group_buy_id: int) -> Optional[Assignment]:
        """Pick top-voted application and create assignment.
        
        Updates status to 'matched'.
        
        Also updates:
        - Transaction records: sets payee_id to selected instructor's user_id
        - For paid transactions: creates EscrowHold with release conditions
        """
        # Check group buy exists and is in pending_vote status
        result = await self.db.execute(
            select(GroupBuy).where(GroupBuy.id == group_buy_id)
        )
        group_buy = result.scalar_one_or_none()
        
        if not group_buy:
            raise NotFoundException(f"Group buy {group_buy_id} not found")
        
        if group_buy.status != 'pending_vote':
            raise ValidationException("Group buy is not in voting status")
        
        # Get vote results
        vote_results = await self.get_vote_results(group_buy_id)
        
        if not vote_results:
            raise ValidationException("No votes have been cast")
        
        # Find top-voted application (highest approve count)
        top_app = max(vote_results, key=lambda x: x['approve_count'])
        
        if top_app['approve_count'] == 0:
            raise ValidationException("No applications have approval votes")
        
        # Get the application to find OPC user
        from app.models.application import Application
        app_result = await self.db.execute(
            select(Application).where(Application.id == top_app['application_id'])
        )
        application = app_result.scalar_one_or_none()
        
        if not application:
            raise NotFoundException("Application not found")
        
        # Create assignment
        assignment = Assignment(
            order_id=group_buy.order_id,
            opc_user_id=application.opc_user_id,
            agreed_budget=None,  # Will be set based on price tier
            agreed_timeline_days=None,
            status='pending_start'
        )
        self.db.add(assignment)
        
        # Update group buy status
        group_buy.status = 'matched'
        
        # ===================================================================
        # INTEGRATION: Update Transaction records after instructor finalization
        # ===================================================================
        try:
            # Lazy imports to avoid circular dependencies
            from app.models.transaction import Transaction
            from app.models.escrow_hold import EscrowHold
            
            # Get all transactions for this group buy
            txn_result = await self.db.execute(
                select(Transaction).where(Transaction.group_buy_id == group_buy_id)
            )
            transactions = txn_result.scalars().all()
            
            # Update all transactions with the selected instructor as payee
            for transaction in transactions:
                transaction.payee_id = application.opc_user_id
                
                # For already paid transactions, create/update EscrowHold with release conditions
                if transaction.status == 'paid':
                    # Check if escrow hold already exists
                    if not transaction.escrow_hold:
                        escrow_hold = EscrowHold(
                            transaction_id=transaction.id,
                            held_amount=transaction.amount,
                            release_conditions={
                                "milestone_completion": True,
                                "attendance_rate_threshold": 80
                            },
                            status='holding'
                        )
                        self.db.add(escrow_hold)
                        # Update transaction status to escrow_held
                        transaction.status = 'escrow_held'
                        logger.info(f"Created escrow hold for paid transaction {transaction.id}")
                
                logger.info(f"Updated transaction {transaction.id} payee to instructor {application.opc_user_id}")
            
        except Exception as e:
            # Log error but don't fail the main operation
            logger.error(f"Error updating transactions for group buy {group_buy_id}: {e}")
        # ===================================================================
        
        await self.db.commit()
        await self.db.refresh(assignment)
        logger.info(f"Finalized instructor for group buy {group_buy_id}, assignment {assignment.id}")
        return assignment
    
    async def complete_group_buy(self, group_buy_id: int) -> dict:
        """Complete a group buy and handle escrow releases.
        
        This method:
        1. Gets all members of the group buy
        2. Checks attendance compliance for each member
        3. For compliant members with all milestones approved:
           - Releases escrow (updates EscrowHold status='released', Transaction status='released')
           - Updates GroupBuy.payment_status = 'released'
        4. For non-compliant members, flags for review (logs only, no auto-refund)
        5. Updates GroupBuy.status = 'completed'
        
        Args:
            group_buy_id: ID of the group buy to complete
            
        Returns:
            dict: Completion summary with member statuses
        """
        # Lazy imports to avoid circular dependencies
        from app.models.transaction import Transaction
        from app.models.escrow_hold import EscrowHold
        from app.models.group_buy_member import GroupBuyMember
        from app.models.assignment import Assignment, Milestone
        from app.services.checkin_service import CheckInService
        
        # Get group buy
        result = await self.db.execute(
            select(GroupBuy).where(GroupBuy.id == group_buy_id)
        )
        group_buy = result.scalar_one_or_none()
        
        if not group_buy:
            raise NotFoundException(f"Group buy {group_buy_id} not found")
        
        # Get all active members
        member_result = await self.db.execute(
            select(GroupBuyMember).where(
                and_(
                    GroupBuyMember.group_buy_id == group_buy_id,
                    GroupBuyMember.status == 'active'
                )
            )
        )
        members = member_result.scalars().all()
        
        # Get assignment for this group buy's order
        assignment = None
        all_milestones_approved = False
        if group_buy.order_id:
            assignment_result = await self.db.execute(
                select(Assignment).where(Assignment.order_id == group_buy.order_id)
            )
            assignment = assignment_result.scalar_one_or_none()
            
            if assignment:
                # Check if all milestones are approved
                milestones_result = await self.db.execute(
                    select(Milestone).where(Milestone.assignment_id == assignment.id)
                )
                milestones = milestones_result.scalars().all()
                all_milestones_approved = all(m.status == 'approved' for m in milestones) if milestones else True
        
        # Initialize CheckInService
        checkin_service = CheckInService(self.db)
        
        # Track completion summary
        completion_summary = {
            'group_buy_id': group_buy_id,
            'total_members': len(members),
            'compliant_members': 0,
            'non_compliant_members': 0,
            'released_transactions': 0,
            'flagged_for_review': [],
            'member_statuses': []
        }
        
        # Process each member
        for member in members:
            member_status = {
                'user_id': member.user_id,
                'attendance_compliant': False,
                'milestones_approved': all_milestones_approved,
                'escrow_released': False,
                'flagged': False
            }
            
            try:
                # Check attendance compliance
                is_compliant = await checkin_service.check_attendance_compliance(
                    member.user_id, group_buy_id
                )
                member_status['attendance_compliant'] = is_compliant
                
                # Get member's transaction
                txn_result = await self.db.execute(
                    select(Transaction).where(
                        and_(
                            Transaction.group_buy_id == group_buy_id,
                            Transaction.payer_id == member.user_id
                        )
                    )
                )
                transaction = txn_result.scalar_one_or_none()
                
                if is_compliant and all_milestones_approved and transaction:
                    # Release escrow for compliant member
                    if transaction.escrow_hold and transaction.escrow_hold.status == 'holding':
                        transaction.escrow_hold.status = 'released'
                        transaction.escrow_hold.actual_release_date = datetime.utcnow()
                        transaction.status = 'released'
                        member_status['escrow_released'] = True
                        completion_summary['released_transactions'] += 1
                        logger.info(f"Released escrow for member {member.user_id} in group buy {group_buy_id}")
                    elif transaction.status == 'escrow_held':
                        # Transaction is in escrow but no hold record - update directly
                        transaction.status = 'released'
                        member_status['escrow_released'] = True
                        completion_summary['released_transactions'] += 1
                        logger.info(f"Released transaction {transaction.id} for member {member.user_id}")
                    
                    completion_summary['compliant_members'] += 1
                else:
                    # Non-compliant member - flag for review
                    completion_summary['non_compliant_members'] += 1
                    member_status['flagged'] = True
                    flag_reason = []
                    if not is_compliant:
                        flag_reason.append("attendance_non_compliant")
                    if not all_milestones_approved:
                        flag_reason.append("milestones_not_approved")
                    
                    completion_summary['flagged_for_review'].append({
                        'user_id': member.user_id,
                        'reasons': flag_reason
                    })
                    logger.warning(f"Member {member.user_id} flagged for review in group buy {group_buy_id}: {flag_reason}")
                
            except Exception as e:
                # Log error but continue processing other members
                logger.error(f"Error processing member {member.user_id} in group buy {group_buy_id}: {e}")
                member_status['flagged'] = True
                completion_summary['flagged_for_review'].append({
                    'user_id': member.user_id,
                    'reasons': ['processing_error']
                })
            
            completion_summary['member_statuses'].append(member_status)
        
        # Update group buy status
        group_buy.status = 'completed'
        
        # Update payment status if any transactions were released
        if completion_summary['released_transactions'] > 0:
            group_buy.payment_status = 'released'
        
        await self.db.commit()
        logger.info(f"Group buy {group_buy_id} completed. Summary: {completion_summary}")
        
        return completion_summary
    
    async def get_group_buy_members(self, group_buy_id: int) -> list:
        """Get member list for a group buy."""
        # Check group buy exists
        result = await self.db.execute(
            select(GroupBuy).where(GroupBuy.id == group_buy_id)
        )
        if not result.scalar_one_or_none():
            raise NotFoundException(f"Group buy {group_buy_id} not found")
        
        # Get members with user info
        member_query = (
            select(GroupBuyMember, User)
            .join(User, GroupBuyMember.user_id == User.id)
            .where(
                and_(
                    GroupBuyMember.group_buy_id == group_buy_id,
                    GroupBuyMember.status == 'active'
                )
            )
            .order_by(GroupBuyMember.joined_at)
        )
        member_result = await self.db.execute(member_query)
        
        members = []
        for member, user in member_result.all():
            members.append({
                'user_id': member.user_id,
                'nickname': user.name,
                'avatar': user.avatar_url,
                'role': member.role,
                'joined_at': member.joined_at
            })
        
        return members
