"""
Admin service for handling admin operations.

Provides methods for:
- Dashboard statistics
- Agent log management
- Intervention queue management
- User management
- Order overview
- Agent quality metrics
"""
import logging
import math
from datetime import date, datetime
from typing import Optional, List, Any
from sqlalchemy import select, func, and_, or_, desc
from sqlalchemy.ext.asyncio import AsyncSession

from app.models.user import User
from app.models.order import Order
from app.models.course import Course
from app.models.assignment import Assignment
from app.models.agent_log import AgentLog
from app.core.exceptions import NotFoundException, ValidationException

logger = logging.getLogger(__name__)


class AdminService:
    """Service for handling admin operations."""
    
    async def get_dashboard_stats(self, db: AsyncSession) -> dict:
        """
        Get aggregate statistics for admin dashboard.
        
        Args:
            db: Database session
            
        Returns:
            dict: Dashboard statistics
        """
        # Get total users count
        users_result = await db.execute(select(func.count(User.id)))
        total_users = users_result.scalar() or 0
        
        # Get total orders count
        orders_result = await db.execute(select(func.count(Order.id)))
        total_orders = orders_result.scalar() or 0
        
        # Get total courses count (published only)
        courses_result = await db.execute(
            select(func.count(Course.id)).where(Course.status == 'published')
        )
        total_courses = courses_result.scalar() or 0
        
        # Get active assignments count (status = 'active')
        assignments_result = await db.execute(
            select(func.count(Assignment.id)).where(Assignment.status == 'active')
        )
        active_assignments = assignments_result.scalar() or 0
        
        # Get open orders count (status = 'open')
        open_orders_result = await db.execute(
            select(func.count(Order.id)).where(Order.status == 'open')
        )
        open_orders = open_orders_result.scalar() or 0
        
        return {
            "total_users": total_users,
            "total_orders": total_orders,
            "total_courses": total_courses,
            "active_assignments": active_assignments,
            "open_orders": open_orders
        }
    
    async def get_agent_logs(
        self,
        db: AsyncSession,
        agent_type: Optional[str] = None,
        page: int = 1,
        page_size: int = 20,
        date_from: Optional[date] = None,
        date_to: Optional[date] = None
    ) -> dict:
        """
        Get paginated agent logs with filters.
        
        Args:
            db: Database session
            agent_type: Filter by agent type (career, sales, demand, pm)
            page: Page number (1-indexed)
            page_size: Number of items per page
            date_from: Filter logs from this date
            date_to: Filter logs to this date
            
        Returns:
            dict: Paginated agent logs with metadata
        """
        # Build base query
        query = select(AgentLog)
        count_query = select(func.count(AgentLog.id))
        
        # Apply filters
        conditions = []
        
        if agent_type:
            conditions.append(AgentLog.agent_type == agent_type)
        
        if date_from:
            conditions.append(AgentLog.created_at >= date_from)
        
        if date_to:
            # Include the entire day
            datetime_to = datetime.combine(date_to, datetime.max.time())
            conditions.append(AgentLog.created_at <= datetime_to)
        
        if conditions:
            query = query.where(and_(*conditions))
            count_query = count_query.where(and_(*conditions))
        
        # Get total count
        total_result = await db.execute(count_query)
        total = total_result.scalar() or 0
        
        # Calculate pagination
        total_pages = math.ceil(total / page_size) if total > 0 else 1
        offset = (page - 1) * page_size
        
        # Get paginated results
        query = query.order_by(desc(AgentLog.created_at)).offset(offset).limit(page_size)
        result = await db.execute(query)
        logs = result.scalars().all()
        
        return {
            "items": logs,
            "total": total,
            "page": page,
            "page_size": page_size,
            "total_pages": total_pages
        }
    
    async def get_agent_log_detail(self, db: AsyncSession, log_id: int) -> AgentLog:
        """
        Get single agent log with full session data.
        
        Args:
            db: Database session
            log_id: Agent log ID
            
        Returns:
            AgentLog: The agent log entry
            
        Raises:
            NotFoundException: If log not found
        """
        result = await db.execute(select(AgentLog).where(AgentLog.id == log_id))
        log = result.scalar_one_or_none()
        
        if not log:
            raise NotFoundException(f"Agent log with id {log_id} not found")
        
        return log
    
    async def get_intervention_queue(
        self,
        db: AsyncSession,
        page: int = 1,
        page_size: int = 20
    ) -> dict:
        """
        Get agent interactions flagged for review.
        
        Flags include:
        - error: Agent interactions with errors
        - low_confidence: Interactions with low confidence in output
        - user_complaint: Flagged by user feedback
        
        Args:
            db: Database session
            page: Page number
            page_size: Items per page
            
        Returns:
            dict: Paginated intervention items
        """
        # Build query for logs with errors or flagged in metadata
        # For now, we flag logs with non-null error field
        # In the future, could check output_data for confidence scores
        
        query = select(AgentLog).where(AgentLog.error.isnot(None))
        count_query = select(func.count(AgentLog.id)).where(AgentLog.error.isnot(None))
        
        # Get total count
        total_result = await db.execute(count_query)
        total = total_result.scalar() or 0
        
        # Calculate pagination
        total_pages = math.ceil(total / page_size) if total > 0 else 1
        offset = (page - 1) * page_size
        
        # Get paginated results
        query = query.order_by(desc(AgentLog.created_at)).offset(offset).limit(page_size)
        result = await db.execute(query)
        logs = result.scalars().all()
        
        # Convert to intervention items with flags
        items = []
        for log in logs:
            flags = ["error"]  # Default flag for error logs
            
            # Check for low confidence in output_data (if applicable)
            if log.output_data:
                confidence = log.output_data.get("confidence")
                if confidence is not None and confidence < 0.7:
                    flags.append("low_confidence")
            
            items.append({
                "id": log.id,
                "agent_type": log.agent_type,
                "user_id": log.user_id,
                "session_id": log.session_id,
                "error": log.error,
                "created_at": log.created_at,
                "flags": flags
            })
        
        return {
            "items": items,
            "total": total,
            "page": page,
            "page_size": page_size,
            "total_pages": total_pages
        }
    
    async def resolve_intervention(
        self,
        db: AsyncSession,
        log_id: int,
        resolution_note: str
    ) -> AgentLog:
        """
        Mark intervention as resolved with a note.
        
        Args:
            db: Database session
            log_id: Agent log ID
            resolution_note: Note explaining resolution
            
        Returns:
            AgentLog: Updated agent log
            
        Raises:
            NotFoundException: If log not found
        """
        result = await db.execute(select(AgentLog).where(AgentLog.id == log_id))
        log = result.scalar_one_or_none()
        
        if not log:
            raise NotFoundException(f"Agent log with id {log_id} not found")
        
        # Store resolution in human_override field
        if log.human_override is None:
            log.human_override = {}
        
        log.human_override["resolution"] = {
            "resolved_at": datetime.utcnow().isoformat(),
            "resolution_note": resolution_note,
            "status": "resolved"
        }
        
        # Clear the error since it's resolved
        log.error = None
        
        await db.commit()
        await db.refresh(log)
        
        logger.info(f"Intervention {log_id} resolved with note: {resolution_note[:50]}...")
        
        return log
    
    async def get_users(
        self,
        db: AsyncSession,
        role: Optional[str] = None,
        status: Optional[str] = None,
        page: int = 1,
        page_size: int = 20,
        search: Optional[str] = None
    ) -> dict:
        """
        Get paginated user list with filters.
        
        Args:
            db: Database session
            role: Filter by role (learner, enterprise)
            status: Filter by status (active, suspended)
            page: Page number
            page_size: Items per page
            search: Search term for name or phone
            
        Returns:
            dict: Paginated user list
        """
        # Build base query
        query = select(User)
        count_query = select(func.count(User.id))
        
        # Apply filters
        conditions = []
        
        if role:
            conditions.append(User.role == role)
        
        if status:
            conditions.append(User.status == status)
        
        if search:
            search_term = f"%{search}%"
            conditions.append(
                or_(
                    User.name.ilike(search_term),
                    User.phone.ilike(search_term)
                )
            )
        
        if conditions:
            query = query.where(and_(*conditions))
            count_query = count_query.where(and_(*conditions))
        
        # Get total count
        total_result = await db.execute(count_query)
        total = total_result.scalar() or 0
        
        # Calculate pagination
        total_pages = math.ceil(total / page_size) if total > 0 else 1
        offset = (page - 1) * page_size
        
        # Get paginated results
        query = query.order_by(desc(User.created_at)).offset(offset).limit(page_size)
        result = await db.execute(query)
        users = result.scalars().all()
        
        return {
            "items": users,
            "total": total,
            "page": page,
            "page_size": page_size,
            "total_pages": total_pages
        }
    
    async def update_user_status(
        self,
        db: AsyncSession,
        user_id: int,
        new_status: str
    ) -> User:
        """
        Update user status (activate/deactivate).
        
        Args:
            db: Database session
            user_id: User ID
            new_status: New status (active, suspended)
            
        Returns:
            User: Updated user
            
        Raises:
            NotFoundException: If user not found
            ValidationException: If status is invalid
        """
        if new_status not in ("active", "suspended"):
            raise ValidationException("Status must be 'active' or 'suspended'")
        
        result = await db.execute(select(User).where(User.id == user_id))
        user = result.scalar_one_or_none()
        
        if not user:
            raise NotFoundException(f"User with id {user_id} not found")
        
        old_status = user.status
        user.status = new_status
        
        await db.commit()
        await db.refresh(user)
        
        logger.info(f"User {user_id} status changed from {old_status} to {new_status}")
        
        return user
    
    async def get_order_overview(self, db: AsyncSession) -> dict:
        """
        Get order counts by status.
        
        Args:
            db: Database session
            
        Returns:
            dict: Order counts grouped by status
        """
        # Get total orders count
        total_result = await db.execute(select(func.count(Order.id)))
        total = total_result.scalar() or 0
        
        # Get counts by status
        status_result = await db.execute(
            select(Order.status, func.count(Order.id).label('count'))
            .group_by(Order.status)
            .order_by(desc('count'))
        )
        status_counts = status_result.all()
        
        by_status = [
            {"status": row.status, "count": row.count}
            for row in status_counts
        ]
        
        return {
            "total": total,
            "by_status": by_status
        }
    
    async def get_agent_quality_metrics(
        self,
        db: AsyncSession,
        agent_type: Optional[str] = None,
        date_from: Optional[date] = None,
        date_to: Optional[date] = None
    ) -> dict:
        """
        Get quality metrics for agents.
        
        Args:
            db: Database session
            agent_type: Filter by specific agent type
            date_from: Start date for metrics
            date_to: End date for metrics
            
        Returns:
            dict: Agent quality metrics
        """
        # Build base conditions
        conditions = []
        
        if date_from:
            conditions.append(AgentLog.created_at >= date_from)
        
        if date_to:
            datetime_to = datetime.combine(date_to, datetime.max.time())
            conditions.append(AgentLog.created_at <= datetime_to)
        
        # Determine which agent types to query
        agent_types = [agent_type] if agent_type else ["career", "sales", "demand", "pm"]
        
        metrics = []
        
        for at in agent_types:
            type_conditions = conditions.copy()
            type_conditions.append(AgentLog.agent_type == at)
            
            # Total sessions (unique session_ids)
            sessions_query = select(func.count(func.distinct(AgentLog.session_id))).where(and_(*type_conditions))
            sessions_result = await db.execute(sessions_query)
            total_sessions = sessions_result.scalar() or 0
            
            # Total interactions
            interactions_query = select(func.count(AgentLog.id)).where(and_(*type_conditions))
            interactions_result = await db.execute(interactions_query)
            total_interactions = interactions_result.scalar() or 0
            
            # Error count
            error_conditions = type_conditions.copy()
            error_conditions.append(AgentLog.error.isnot(None))
            errors_query = select(func.count(AgentLog.id)).where(and_(*error_conditions))
            errors_result = await db.execute(errors_query)
            error_count = errors_result.scalar() or 0
            
            # Human override count
            override_conditions = type_conditions.copy()
            override_conditions.append(AgentLog.human_override.isnot(None))
            override_query = select(func.count(AgentLog.id)).where(and_(*override_conditions))
            override_result = await db.execute(override_query)
            human_override_count = override_result.scalar() or 0
            
            # Average latency
            latency_conditions = type_conditions.copy()
            latency_conditions.append(AgentLog.latency_ms.isnot(None))
            latency_query = select(func.avg(AgentLog.latency_ms)).where(and_(*latency_conditions))
            latency_result = await db.execute(latency_query)
            avg_latency = latency_result.scalar()
            
            # Calculate metrics
            if total_interactions > 0:
                error_rate = round((error_count / total_interactions) * 100, 2)
                avg_turns = round(total_interactions / total_sessions, 2) if total_sessions > 0 else 0
                completion_rate = round(100 - error_rate, 2)
            else:
                error_rate = 0.0
                avg_turns = 0.0
                completion_rate = 100.0
            
            metrics.append({
                "agent_type": at,
                "total_sessions": total_sessions,
                "total_interactions": total_interactions,
                "avg_turns_per_session": avg_turns,
                "avg_latency_ms": float(avg_latency) if avg_latency else None,
                "completion_rate": completion_rate,
                "error_rate": error_rate,
                "human_override_count": human_override_count
            })
        
        return {
            "metrics": metrics,
            "date_from": date_from,
            "date_to": date_to
        }


# Service instance
admin_service = AdminService()
