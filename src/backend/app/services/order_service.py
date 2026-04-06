"""
Order service for managing orders, applications, assignments, and milestones.
"""
import logging
from datetime import datetime, date, timedelta
from typing import Optional
from decimal import Decimal

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, or_, desc, asc
from sqlalchemy.orm import selectinload

from app.models.order import Order
from app.models.application import Application
from app.models.assignment import Assignment, Milestone
from app.models.user import User
from app.models.user_profile import UserProfile
from app.schemas.order import OrderCreate, OrderUpdate, OrderFilter
from app.schemas.application import ApplicationCreate
from app.schemas.assignment import (
    AssignmentCreate, AssignmentStatusUpdate, 
    MilestoneCreate, MilestoneSubmission, MilestoneReview
)
from app.core.exceptions import NotFoundException, ForbiddenException, ConflictException, ValidationException

logger = logging.getLogger(__name__)


class OrderService:
    """Service for managing orders, applications, assignments, and milestones."""
    
    def __init__(self, db: AsyncSession):
        self.db = db
    
    # ==================== Order Operations ====================
    
    async def create_order(self, enterprise_id: int, data: OrderCreate) -> Order:
        """Create a new order. Set status to 'open' and posted_at."""
        order = Order(
            enterprise_id=enterprise_id,
            title=data.title,
            description=data.description,
            category=data.category,
            subcategory=data.subcategory,
            budget_min=Decimal(str(data.budget_min)) if data.budget_min else None,
            budget_max=Decimal(str(data.budget_max)) if data.budget_max else None,
            timeline_days=data.timeline_days,
            skills_required=data.skills_required,
            deliverables=data.deliverables,
            difficulty_level=data.difficulty_level,
            deadline=data.deadline,
            status='open',
            posted_at=datetime.utcnow()
        )
        self.db.add(order)
        await self.db.commit()
        await self.db.refresh(order)
        logger.info(f"Created order {order.id} by enterprise {enterprise_id}")
        return order
    
    async def list_orders(self, filters: OrderFilter, user_id: int = None) -> tuple[list, int]:
        """List orders with filtering, sorting, pagination.
        Include enterprise name/avatar via join.
        Include application_count subquery.
        If user_id provided, include has_applied flag."""
        # Build base query
        query = select(Order).options(
            selectinload(Order.enterprise)
        )
        
        # Apply filters
        if filters.category:
            query = query.where(Order.category == filters.category)
        
        if filters.status:
            query = query.where(Order.status == filters.status)
        else:
            # Default to open orders
            query = query.where(Order.status.in_(['open', 'matching']))
        
        if filters.budget_min is not None:
            query = query.where(
                or_(
                    Order.budget_max >= filters.budget_min,
                    Order.budget_min >= filters.budget_min
                )
            )
        
        if filters.budget_max is not None:
            query = query.where(
                or_(
                    Order.budget_min <= filters.budget_max,
                    Order.budget_max <= filters.budget_max
                )
            )
        
        if filters.skills:
            # Filter orders that require any of the specified skills
            skill_conditions = [
                Order.skills_required.contains([skill]) for skill in filters.skills
            ]
            query = query.where(or_(*skill_conditions))
        
        # Apply sorting
        if filters.sort_by == "newest":
            query = query.order_by(desc(Order.posted_at))
        elif filters.sort_by == "budget_high":
            query = query.order_by(desc(Order.budget_max))
        elif filters.sort_by == "deadline_soon":
            query = query.order_by(asc(Order.deadline))
        else:
            query = query.order_by(desc(Order.created_at))
        
        # Get total count
        count_query = select(func.count()).select_from(query.subquery())
        total_result = await self.db.execute(count_query)
        total = total_result.scalar()
        
        # Apply pagination
        offset = (filters.page - 1) * filters.page_size
        query = query.offset(offset).limit(filters.page_size)
        
        result = await self.db.execute(query)
        orders = result.scalars().all()
        
        # Get application counts for each order
        order_ids = [o.id for o in orders]
        if order_ids:
            app_count_query = (
                select(Application.order_id, func.count(Application.id).label('count'))
                .where(Application.order_id.in_(order_ids))
                .group_by(Application.order_id)
            )
            app_count_result = await self.db.execute(app_count_query)
            app_counts = {row.order_id: row.count for row in app_count_result.all()}
        else:
            app_counts = {}
        
        # Check if user has applied (if user_id provided)
        user_applied = {}
        if user_id:
            applied_query = (
                select(Application.order_id)
                .where(
                    and_(
                        Application.order_id.in_(order_ids),
                        Application.opc_user_id == user_id
                    )
                )
            )
            applied_result = await self.db.execute(applied_query)
            user_applied = {row.order_id: True for row in applied_result.all()}
        
        # Build response items
        items = []
        for order in orders:
            enterprise = order.enterprise
            item = {
                'id': order.id,
                'enterprise_id': order.enterprise_id,
                'enterprise_name': enterprise.name if enterprise else None,
                'enterprise_avatar': enterprise.avatar_url if enterprise else None,
                'title': order.title,
                'description': order.description,
                'category': order.category,
                'budget_min': float(order.budget_min) if order.budget_min else None,
                'budget_max': float(order.budget_max) if order.budget_max else None,
                'timeline_days': order.timeline_days,
                'skills_required': order.skills_required,
                'status': order.status,
                'posted_at': order.posted_at,
                'deadline': order.deadline,
                'application_count': app_counts.get(order.id, 0),
                'created_at': order.created_at,
                'has_applied': user_applied.get(order.id, False)
            }
            items.append(item)
        
        return items, total
    
    async def get_order_detail(self, order_id: int, user_id: int = None) -> dict:
        """Get order with enterprise info, application count, assignment if exists.
        If user_id, check if user has applied."""
        result = await self.db.execute(
            select(Order)
            .options(selectinload(Order.enterprise))
            .where(Order.id == order_id)
        )
        order = result.scalar_one_or_none()
        
        if not order:
            raise NotFoundException(f"Order {order_id} not found")
        
        enterprise = order.enterprise
        
        # Get application count
        app_count_result = await self.db.execute(
            select(func.count(Application.id)).where(Application.order_id == order_id)
        )
        application_count = app_count_result.scalar()
        
        # Check if user has applied
        has_applied = False
        if user_id:
            applied_result = await self.db.execute(
                select(Application).where(
                    and_(
                        Application.order_id == order_id,
                        Application.opc_user_id == user_id
                    )
                )
            )
            has_applied = applied_result.scalar_one_or_none() is not None
        
        # Get assignment if exists
        assignment = None
        assignment_result = await self.db.execute(
            select(Assignment)
            .options(selectinload(Assignment.milestones))
            .where(Assignment.order_id == order_id)
        )
        assignment_obj = assignment_result.scalar_one_or_none()
        
        if assignment_obj:
            # Get OPC info
            opc_result = await self.db.execute(
                select(User).where(User.id == assignment_obj.opc_user_id)
            )
            opc = opc_result.scalar_one_or_none()
            
            assignment = {
                'id': assignment_obj.id,
                'order_id': assignment_obj.order_id,
                'opc_user_id': assignment_obj.opc_user_id,
                'opc_name': opc.name if opc else None,
                'agreed_budget': float(assignment_obj.agreed_budget) if assignment_obj.agreed_budget else None,
                'agreed_timeline_days': assignment_obj.agreed_timeline_days,
                'status': assignment_obj.status,
                'start_date': assignment_obj.start_date,
                'deadline_date': assignment_obj.deadline_date,
                'completed_at': assignment_obj.completed_at,
                'milestones': [
                    {
                        'id': m.id,
                        'assignment_id': m.assignment_id,
                        'sequence_number': m.sequence_number,
                        'title': m.title,
                        'requirements': m.requirements,
                        'due_date': m.due_date,
                        'status': m.status,
                        'submitted_at': m.submitted_at,
                        'approved_at': m.approved_at,
                        'reviewer_feedback': m.reviewer_feedback
                    }
                    for m in assignment_obj.milestones
                ]
            }
        
        return {
            'id': order.id,
            'enterprise_id': order.enterprise_id,
            'enterprise_name': enterprise.name if enterprise else None,
            'enterprise_avatar': enterprise.avatar_url if enterprise else None,
            'title': order.title,
            'description': order.description,
            'category': order.category,
            'subcategory': order.subcategory,
            'budget_min': float(order.budget_min) if order.budget_min else None,
            'budget_max': float(order.budget_max) if order.budget_max else None,
            'timeline_days': order.timeline_days,
            'skills_required': order.skills_required,
            'deliverables': order.deliverables,
            'status': order.status,
            'difficulty_level': order.difficulty_level,
            'posted_at': order.posted_at,
            'deadline': order.deadline,
            'application_count': application_count,
            'created_at': order.created_at,
            'has_applied': has_applied,
            'assignment': assignment
        }
    
    async def update_order(self, order_id: int, enterprise_id: int, data: OrderUpdate) -> Order:
        """Update order. Only owner can update. Check status transitions."""
        result = await self.db.execute(
            select(Order).where(Order.id == order_id)
        )
        order = result.scalar_one_or_none()
        
        if not order:
            raise NotFoundException(f"Order {order_id} not found")
        
        if order.enterprise_id != enterprise_id:
            raise ForbiddenException("Only order owner can update")
        
        # Validate status transition if status is being updated
        if data.status and data.status != order.status:
            valid_transitions = {
                'draft': ['open', 'cancelled'],
                'open': ['matching', 'cancelled'],
                'matching': ['in_progress', 'cancelled'],
                'in_progress': ['delivered', 'cancelled'],
                'delivered': ['completed', 'cancelled'],
                'completed': [],
                'cancelled': []
            }
            
            if data.status not in valid_transitions.get(order.status, []):
                raise ValidationException(
                    f"Invalid status transition from {order.status} to {data.status}"
                )
            
            order.status = data.status
            
            # Set posted_at when transitioning to open
            if data.status == 'open' and not order.posted_at:
                order.posted_at = datetime.utcnow()
        
        # Update other fields
        if data.title:
            order.title = data.title
        if data.description is not None:
            order.description = data.description
        if data.category:
            order.category = data.category
        if data.budget_min is not None:
            order.budget_min = Decimal(str(data.budget_min))
        if data.budget_max is not None:
            order.budget_max = Decimal(str(data.budget_max))
        if data.timeline_days is not None:
            order.timeline_days = data.timeline_days
        if data.skills_required is not None:
            order.skills_required = data.skills_required
        if data.deliverables is not None:
            order.deliverables = data.deliverables
        
        await self.db.commit()
        await self.db.refresh(order)
        logger.info(f"Updated order {order_id}")
        return order
    
    # ==================== Application Operations ====================
    
    async def apply_for_order(self, order_id: int, opc_user_id: int, data: ApplicationCreate) -> Application:
        """OPC applies for an order. Check: order is open, no duplicate application."""
        # Check order exists and is open
        result = await self.db.execute(
            select(Order).where(Order.id == order_id)
        )
        order = result.scalar_one_or_none()
        
        if not order:
            raise NotFoundException(f"Order {order_id} not found")
        
        if order.status not in ['open', 'matching']:
            raise ValidationException(f"Order is not accepting applications (status: {order.status})")
        
        # Check for duplicate application
        existing = await self.db.execute(
            select(Application).where(
                and_(
                    Application.order_id == order_id,
                    Application.opc_user_id == opc_user_id
                )
            )
        )
        if existing.scalar_one_or_none():
            raise ConflictException("You have already applied for this order")
        
        # Create application
        application = Application(
            order_id=order_id,
            opc_user_id=opc_user_id,
            proposal_text=data.proposal_text,
            timeline_proposed=data.timeline_proposed,
            budget_proposed=Decimal(str(data.budget_proposed)) if data.budget_proposed else None,
            experience_refs=data.experience_refs,
            status='pending'
        )
        self.db.add(application)
        await self.db.commit()
        await self.db.refresh(application)
        logger.info(f"Created application {application.id} for order {order_id} by user {opc_user_id}")
        return application
    
    async def get_order_applications(self, order_id: int, enterprise_id: int) -> list:
        """Get applications for an order. Only order owner can view. Join with OPC profile."""
        # Check order exists and belongs to enterprise
        result = await self.db.execute(
            select(Order).where(Order.id == order_id)
        )
        order = result.scalar_one_or_none()
        
        if not order:
            raise NotFoundException(f"Order {order_id} not found")
        
        if order.enterprise_id != enterprise_id:
            raise ForbiddenException("Only order owner can view applications")
        
        # Get applications with OPC info
        result = await self.db.execute(
            select(Application, User, UserProfile)
            .join(User, Application.opc_user_id == User.id)
            .outerjoin(UserProfile, User.id == UserProfile.user_id)
            .where(Application.order_id == order_id)
            .order_by(desc(Application.match_score))
        )
        
        applications = []
        for app, user, profile in result.all():
            applications.append({
                'id': app.id,
                'order_id': app.order_id,
                'opc_user_id': app.opc_user_id,
                'opc_name': user.name,
                'opc_avatar': user.avatar_url,
                'opc_rating': float(profile.rating) if profile else None,
                'opc_skills': profile.skills if profile else None,
                'proposal_text': app.proposal_text,
                'timeline_proposed': app.timeline_proposed,
                'budget_proposed': float(app.budget_proposed) if app.budget_proposed else None,
                'status': app.status,
                'match_score': float(app.match_score) if app.match_score else None,
                'applied_at': app.applied_at
            })
        
        return applications
    
    async def get_user_applications(self, user_id: int, status: str = None) -> list:
        """Get user's applications with order info."""
        query = (
            select(Application, Order, User)
            .join(Order, Application.order_id == Order.id)
            .join(User, Order.enterprise_id == User.id)
            .where(Application.opc_user_id == user_id)
        )
        
        if status:
            query = query.where(Application.status == status)
        
        query = query.order_by(desc(Application.applied_at))
        
        result = await self.db.execute(query)
        
        applications = []
        for app, order, enterprise in result.all():
            applications.append({
                'id': app.id,
                'order_id': app.order_id,
                'opc_user_id': app.opc_user_id,
                'opc_name': None,  # Will be filled by caller if needed
                'proposal_text': app.proposal_text,
                'timeline_proposed': app.timeline_proposed,
                'budget_proposed': float(app.budget_proposed) if app.budget_proposed else None,
                'status': app.status,
                'match_score': float(app.match_score) if app.match_score else None,
                'applied_at': app.applied_at,
                'order_title': order.title,
                'order_status': order.status,
                'enterprise_name': enterprise.name
            })
        
        return applications
    
    async def update_application_status(self, application_id: int, enterprise_id: int, status: str) -> Application:
        """Accept or reject application. Only order owner can do this."""
        # Get application with order
        result = await self.db.execute(
            select(Application, Order)
            .join(Order, Application.order_id == Order.id)
            .where(Application.id == application_id)
        )
        row = result.one_or_none()
        
        if not row:
            raise NotFoundException(f"Application {application_id} not found")
        
        application, order = row
        
        if order.enterprise_id != enterprise_id:
            raise ForbiddenException("Only order owner can update application status")
        
        if application.status != 'pending':
            raise ValidationException(f"Application is already {application.status}")
        
        if status not in ['accepted', 'rejected']:
            raise ValidationException("Status must be 'accepted' or 'rejected'")
        
        application.status = status
        await self.db.commit()
        await self.db.refresh(application)
        logger.info(f"Application {application_id} status updated to {status}")
        return application
    
    # ==================== Assignment Operations ====================
    
    async def create_assignment(self, data: AssignmentCreate, enterprise_id: int) -> Assignment:
        """Create assignment from accepted application. Update order status to 'in_progress'.
        Create default milestones if order has deliverables."""
        # Get application with order
        result = await self.db.execute(
            select(Application, Order)
            .join(Order, Application.order_id == Order.id)
            .where(
                and_(
                    Application.order_id == data.order_id,
                    Application.opc_user_id == data.opc_user_id
                )
            )
        )
        row = result.one_or_none()
        
        if not row:
            raise NotFoundException("Application not found")
        
        application, order = row
        
        if order.enterprise_id != enterprise_id:
            raise ForbiddenException("Only order owner can create assignment")
        
        if application.status != 'accepted':
            raise ValidationException("Application must be accepted first")
        
        # Check if assignment already exists
        existing = await self.db.execute(
            select(Assignment).where(Assignment.order_id == data.order_id)
        )
        if existing.scalar_one_or_none():
            raise ConflictException("Assignment already exists for this order")
        
        # Create assignment
        assignment = Assignment(
            order_id=data.order_id,
            opc_user_id=data.opc_user_id,
            agreed_budget=Decimal(str(data.agreed_budget)) if data.agreed_budget else application.budget_proposed,
            agreed_timeline_days=data.agreed_timeline_days or application.timeline_proposed,
            status='pending_start',
            accepted_at=datetime.utcnow()
        )
        self.db.add(assignment)
        await self.db.flush()  # Get assignment ID
        
        # Create milestones from deliverables if available
        if order.deliverables:
            for i, deliverable in enumerate(order.deliverables, 1):
                milestone = Milestone(
                    assignment_id=assignment.id,
                    sequence_number=i,
                    title=deliverable,
                    requirements=None,
                    due_date=None,
                    status='pending'
                )
                self.db.add(milestone)
        
        # Update order status
        order.status = 'in_progress'
        
        await self.db.commit()
        await self.db.refresh(assignment)
        logger.info(f"Created assignment {assignment.id} for order {data.order_id}")
        return assignment
    
    async def get_assignment(self, assignment_id: int, user_id: int) -> dict:
        """Get assignment with milestones. Must be participant (OPC or enterprise)."""
        result = await self.db.execute(
            select(Assignment, Order)
            .join(Order, Assignment.order_id == Order.id)
            .options(selectinload(Assignment.milestones))
            .where(Assignment.id == assignment_id)
        )
        row = result.one_or_none()
        
        if not row:
            raise NotFoundException(f"Assignment {assignment_id} not found")
        
        assignment, order = row
        
        # Check permission
        if assignment.opc_user_id != user_id and order.enterprise_id != user_id:
            raise ForbiddenException("Only participants can view assignment")
        
        # Get OPC info
        opc_result = await self.db.execute(
            select(User).where(User.id == assignment.opc_user_id)
        )
        opc = opc_result.scalar_one_or_none()
        
        return {
            'id': assignment.id,
            'order_id': assignment.order_id,
            'opc_user_id': assignment.opc_user_id,
            'opc_name': opc.name if opc else None,
            'agreed_budget': float(assignment.agreed_budget) if assignment.agreed_budget else None,
            'agreed_timeline_days': assignment.agreed_timeline_days,
            'status': assignment.status,
            'start_date': assignment.start_date,
            'deadline_date': assignment.deadline_date,
            'completed_at': assignment.completed_at,
            'milestones': [
                {
                    'id': m.id,
                    'assignment_id': m.assignment_id,
                    'sequence_number': m.sequence_number,
                    'title': m.title,
                    'requirements': m.requirements,
                    'due_date': m.due_date,
                    'status': m.status,
                    'submitted_at': m.submitted_at,
                    'approved_at': m.approved_at,
                    'reviewer_feedback': m.reviewer_feedback
                }
                for m in assignment.milestones
            ]
        }
    
    async def update_assignment_status(self, assignment_id: int, user_id: int, status: str) -> Assignment:
        """Update assignment status. Validate transitions."""
        result = await self.db.execute(
            select(Assignment, Order)
            .join(Order, Assignment.order_id == Order.id)
            .where(Assignment.id == assignment_id)
        )
        row = result.one_or_none()
        
        if not row:
            raise NotFoundException(f"Assignment {assignment_id} not found")
        
        assignment, order = row
        
        # Check permission - both OPC and enterprise can update
        if assignment.opc_user_id != user_id and order.enterprise_id != user_id:
            raise ForbiddenException("Only participants can update assignment")
        
        # Validate status transition
        valid_transitions = {
            'pending_start': ['active', 'cancelled'],
            'active': ['completed', 'disputed', 'cancelled'],
            'disputed': ['active', 'completed', 'cancelled'],
            'completed': [],
            'cancelled': []
        }
        
        if status not in valid_transitions.get(assignment.status, []):
            raise ValidationException(
                f"Invalid status transition from {assignment.status} to {status}"
            )
        
        assignment.status = status
        
        if status == 'active' and not assignment.start_date:
            assignment.start_date = date.today()
            if assignment.agreed_timeline_days:
                assignment.deadline_date = assignment.start_date + timedelta(days=assignment.agreed_timeline_days)
        
        if status == 'completed':
            assignment.completed_at = datetime.utcnow()
            order.status = 'completed'
        
        await self.db.commit()
        await self.db.refresh(assignment)
        logger.info(f"Assignment {assignment_id} status updated to {status}")
        return assignment
    
    async def get_user_orders(self, user_id: int, role: str, status: str = None) -> list:
        """Get orders for user based on role.
        Enterprise: their posted orders.
        Learner/OPC: their applied/assigned orders."""
        if role == 'enterprise':
            query = select(Order).where(Order.enterprise_id == user_id)
            if status:
                query = query.where(Order.status == status)
            query = query.order_by(desc(Order.created_at))
            
            result = await self.db.execute(query)
            orders = result.scalars().all()
            
            # Get application counts
            order_ids = [o.id for o in orders]
            if order_ids:
                app_count_query = (
                    select(Application.order_id, func.count(Application.id).label('count'))
                    .where(Application.order_id.in_(order_ids))
                    .group_by(Application.order_id)
                )
                app_count_result = await self.db.execute(app_count_query)
                app_counts = {row.order_id: row.count for row in app_count_result.all()}
            else:
                app_counts = {}
            
            return [
                {
                    'id': o.id,
                    'enterprise_id': o.enterprise_id,
                    'title': o.title,
                    'description': o.description,
                    'category': o.category,
                    'budget_min': float(o.budget_min) if o.budget_min else None,
                    'budget_max': float(o.budget_max) if o.budget_max else None,
                    'timeline_days': o.timeline_days,
                    'skills_required': o.skills_required,
                    'status': o.status,
                    'posted_at': o.posted_at,
                    'deadline': o.deadline,
                    'application_count': app_counts.get(o.id, 0),
                    'created_at': o.created_at
                }
                for o in orders
            ]
        else:
            # Learner/OPC: get orders they applied to or are assigned to
            query = (
                select(Order, Application)
                .join(Application, Order.id == Application.order_id)
                .where(Application.opc_user_id == user_id)
            )
            if status:
                query = query.where(Order.status == status)
            query = query.order_by(desc(Application.applied_at))
            
            result = await self.db.execute(query)
            
            orders = []
            for order, app in result.all():
                orders.append({
                    'id': order.id,
                    'enterprise_id': order.enterprise_id,
                    'title': order.title,
                    'description': order.description,
                    'category': order.category,
                    'budget_min': float(order.budget_min) if order.budget_min else None,
                    'budget_max': float(order.budget_max) if order.budget_max else None,
                    'timeline_days': order.timeline_days,
                    'skills_required': order.skills_required,
                    'status': order.status,
                    'posted_at': order.posted_at,
                    'deadline': order.deadline,
                    'application_status': app.status,
                    'created_at': order.created_at
                })
            
            return orders
    
    # ==================== Milestone Operations ====================
    
    async def submit_milestone(self, milestone_id: int, opc_user_id: int, data: MilestoneSubmission) -> Milestone:
        """OPC submits milestone delivery."""
        result = await self.db.execute(
            select(Milestone, Assignment)
            .join(Assignment, Milestone.assignment_id == Assignment.id)
            .where(Milestone.id == milestone_id)
        )
        row = result.one_or_none()
        
        if not row:
            raise NotFoundException(f"Milestone {milestone_id} not found")
        
        milestone, assignment = row
        
        if assignment.opc_user_id != opc_user_id:
            raise ForbiddenException("Only assigned OPC can submit milestone")
        
        if milestone.status not in ['pending', 'in_progress', 'rejected']:
            raise ValidationException(f"Cannot submit milestone with status {milestone.status}")
        
        milestone.submission_url = data.submission_url
        milestone.submission_notes = data.submission_notes
        milestone.status = 'submitted'
        milestone.submitted_at = datetime.utcnow()
        
        await self.db.commit()
        await self.db.refresh(milestone)
        logger.info(f"Milestone {milestone_id} submitted by OPC {opc_user_id}")
        return milestone
    
    async def review_milestone(self, milestone_id: int, enterprise_id: int, data: MilestoneReview) -> Milestone:
        """Enterprise approves/rejects milestone.
        If all milestones approved, mark assignment completed.
        If assignment completed, mark order completed."""
        result = await self.db.execute(
            select(Milestone, Assignment, Order)
            .join(Assignment, Milestone.assignment_id == Assignment.id)
            .join(Order, Assignment.order_id == Order.id)
            .where(Milestone.id == milestone_id)
        )
        row = result.one_or_none()
        
        if not row:
            raise NotFoundException(f"Milestone {milestone_id} not found")
        
        milestone, assignment, order = row
        
        if order.enterprise_id != enterprise_id:
            raise ForbiddenException("Only order owner can review milestone")
        
        if milestone.status != 'submitted':
            raise ValidationException(f"Cannot review milestone with status {milestone.status}")
        
        if data.status not in ['approved', 'rejected']:
            raise ValidationException("Status must be 'approved' or 'rejected'")
        
        milestone.status = data.status
        milestone.reviewer_feedback = data.reviewer_feedback
        
        if data.status == 'approved':
            milestone.approved_at = datetime.utcnow()
            
            # Check if all milestones are approved
            all_milestones_result = await self.db.execute(
                select(Milestone).where(Milestone.assignment_id == assignment.id)
            )
            all_milestones = all_milestones_result.scalars().all()
            
            if all(m.status == 'approved' for m in all_milestones):
                # Mark assignment as completed
                assignment.status = 'completed'
                assignment.completed_at = datetime.utcnow()
                order.status = 'completed'
                logger.info(f"Assignment {assignment.id} and order {order.id} marked as completed")
                
                # ===================================================================
                # INTEGRATION: Check if order is linked to a group buy and trigger completion
                # ===================================================================
                try:
                    from app.models.group_buy import GroupBuy
                    from app.services.group_buy_service import GroupBuyService
                    
                    # Check if this order is linked to a group buy
                    group_buy_result = await self.db.execute(
                        select(GroupBuy).where(GroupBuy.order_id == order.id)
                    )
                    group_buy = group_buy_result.scalar_one_or_none()
                    
                    if group_buy:
                        # All milestones approved - trigger group buy completion
                        group_buy_service = GroupBuyService(self.db)
                        completion_summary = await group_buy_service.complete_group_buy(group_buy.id)
                        logger.info(f"Group buy {group_buy.id} completion triggered by milestone approval. Summary: {completion_summary}")
                
                except Exception as e:
                    # Log error but don't fail the milestone approval
                    logger.error(f"Error triggering group buy completion for order {order.id}: {e}")
                # ===================================================================
        
        await self.db.commit()
        await self.db.refresh(milestone)
        logger.info(f"Milestone {milestone_id} reviewed: {data.status}")
        return milestone
    
    async def get_assignment_milestones(self, assignment_id: int, user_id: int) -> list:
        """Get milestones for an assignment."""
        result = await self.db.execute(
            select(Assignment, Order)
            .join(Order, Assignment.order_id == Order.id)
            .where(Assignment.id == assignment_id)
        )
        row = result.one_or_none()
        
        if not row:
            raise NotFoundException(f"Assignment {assignment_id} not found")
        
        assignment, order = row
        
        # Check permission
        if assignment.opc_user_id != user_id and order.enterprise_id != user_id:
            raise ForbiddenException("Only participants can view milestones")
        
        result = await self.db.execute(
            select(Milestone)
            .where(Milestone.assignment_id == assignment_id)
            .order_by(Milestone.sequence_number)
        )
        milestones = result.scalars().all()
        
        return [
            {
                'id': m.id,
                'assignment_id': m.assignment_id,
                'sequence_number': m.sequence_number,
                'title': m.title,
                'requirements': m.requirements,
                'due_date': m.due_date,
                'status': m.status,
                'submitted_at': m.submitted_at,
                'approved_at': m.approved_at,
                'reviewer_feedback': m.reviewer_feedback
            }
            for m in milestones
        ]
