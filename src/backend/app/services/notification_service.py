"""
Notification service for handling notification operations.
"""
import logging
from datetime import datetime
from typing import Optional, Dict, Any, List

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_

from app.models.notification import Notification
from app.core.exceptions import NotFoundException

logger = logging.getLogger(__name__)


class NotificationService:
    """Service for handling notification operations."""
    
    async def create_notification(
        self,
        db: AsyncSession,
        user_id: int,
        type: str,
        title: str,
        content: Optional[str] = None,
        metadata: Optional[Dict[str, Any]] = None,
        related_entity_type: Optional[str] = None,
        related_entity_id: Optional[int] = None
    ) -> Notification:
        """
        Create a notification record.
        
        Args:
            db: Database session
            user_id: Notification recipient user ID
            type: Notification type
            title: Notification title
            content: Notification body/message
            metadata: Additional metadata (stored as JSON)
            related_entity_type: Related entity type (e.g., 'order', 'assignment')
            related_entity_id: ID of related entity
            
        Returns:
            Notification: The created notification
        """
        notification = Notification(
            user_id=user_id,
            type=type,
            title=title,
            message=content,
            related_entity_type=related_entity_type,
            related_entity_id=related_entity_id
        )
        
        db.add(notification)
        await db.commit()
        await db.refresh(notification)
        
        logger.info(f"Created notification id={notification.id} for user_id={user_id}, type={type}")
        return notification
    
    async def get_notifications(
        self,
        db: AsyncSession,
        user_id: int,
        page: int = 1,
        page_size: int = 20,
        is_read: Optional[bool] = None
    ) -> tuple[List[Notification], int]:
        """
        List user notifications with pagination and optional read filter.
        
        Args:
            db: Database session
            user_id: User ID to get notifications for
            page: Page number (1-based)
            page_size: Number of items per page
            is_read: Filter by read status (None for all)
            
        Returns:
            tuple: (list of notifications, total count)
        """
        # Build base query
        base_query = select(Notification).where(Notification.user_id == user_id)
        
        # Apply read filter if specified
        if is_read is not None:
            if is_read:
                base_query = base_query.where(Notification.read_at.isnot(None))
            else:
                base_query = base_query.where(Notification.read_at.is_(None))
        
        # Get total count
        count_query = select(func.count()).select_from(base_query.subquery())
        total_result = await db.execute(count_query)
        total = total_result.scalar() or 0
        
        # Get paginated results, ordered by created_at desc
        query = base_query.order_by(Notification.created_at.desc())
        query = query.offset((page - 1) * page_size).limit(page_size)
        
        result = await db.execute(query)
        notifications = list(result.scalars().all())
        
        return notifications, total
    
    async def get_unread_count(
        self,
        db: AsyncSession,
        user_id: int
    ) -> int:
        """
        Count unread notifications for a user.
        
        Args:
            db: Database session
            user_id: User ID to count notifications for
            
        Returns:
            int: Number of unread notifications
        """
        query = select(func.count()).where(
            and_(
                Notification.user_id == user_id,
                Notification.read_at.is_(None)
            )
        )
        result = await db.execute(query)
        return result.scalar() or 0
    
    async def mark_as_read(
        self,
        db: AsyncSession,
        user_id: int,
        notification_id: int
    ) -> Notification:
        """
        Mark a single notification as read.
        
        Args:
            db: Database session
            user_id: User ID (for ownership verification)
            notification_id: Notification ID to mark as read
            
        Returns:
            Notification: The updated notification
            
        Raises:
            NotFoundException: If notification not found or doesn't belong to user
        """
        result = await db.execute(
            select(Notification).where(
                and_(
                    Notification.id == notification_id,
                    Notification.user_id == user_id
                )
            )
        )
        notification = result.scalar_one_or_none()
        
        if not notification:
            raise NotFoundException("Notification not found")
        
        if notification.read_at is None:
            notification.read_at = datetime.utcnow()
            await db.commit()
            await db.refresh(notification)
            logger.info(f"Marked notification id={notification_id} as read")
        
        return notification
    
    async def mark_all_as_read(
        self,
        db: AsyncSession,
        user_id: int
    ) -> int:
        """
        Mark all notifications as read for a user.
        
        Args:
            db: Database session
            user_id: User ID to mark notifications for
            
        Returns:
            int: Number of notifications marked as read
        """
        from sqlalchemy import update
        
        now = datetime.utcnow()
        query = (
            update(Notification)
            .where(
                and_(
                    Notification.user_id == user_id,
                    Notification.read_at.is_(None)
                )
            )
            .values(read_at=now)
        )
        
        result = await db.execute(query)
        await db.commit()
        
        count = result.rowcount or 0
        logger.info(f"Marked {count} notifications as read for user_id={user_id}")
        return count
    
    async def delete_notification(
        self,
        db: AsyncSession,
        user_id: int,
        notification_id: int
    ) -> bool:
        """
        Soft delete a notification (mark as deleted).
        
        Note: Currently performs hard delete since model doesn't have deleted_at field.
        In production, consider adding deleted_at field for soft delete.
        
        Args:
            db: Database session
            user_id: User ID (for ownership verification)
            notification_id: Notification ID to delete
            
        Returns:
            bool: True if deleted successfully
            
        Raises:
            NotFoundException: If notification not found or doesn't belong to user
        """
        result = await db.execute(
            select(Notification).where(
                and_(
                    Notification.id == notification_id,
                    Notification.user_id == user_id
                )
            )
        )
        notification = result.scalar_one_or_none()
        
        if not notification:
            raise NotFoundException("Notification not found")
        
        await db.delete(notification)
        await db.commit()
        
        logger.info(f"Deleted notification id={notification_id} for user_id={user_id}")
        return True
    
    # Trigger helpers - convenience functions called by other services
    
    async def notify_order_new_application(
        self,
        db: AsyncSession,
        order_owner_id: int,
        order_id: int,
        applicant_name: str
    ) -> Notification:
        """
        Notify order owner when someone applies to their order.
        
        Args:
            db: Database session
            order_owner_id: User ID of the order owner
            order_id: Order ID
            applicant_name: Name of the applicant
            
        Returns:
            Notification: The created notification
        """
        return await self.create_notification(
            db=db,
            user_id=order_owner_id,
            type="order_new_application",
            title="New Application Received",
            content=f"{applicant_name} has applied to your order",
            related_entity_type="order",
            related_entity_id=order_id
        )
    
    async def notify_order_status_change(
        self,
        db: AsyncSession,
        user_id: int,
        order_id: int,
        new_status: str
    ) -> Notification:
        """
        Notify user when their order status changes.
        
        Args:
            db: Database session
            user_id: User ID to notify
            order_id: Order ID
            new_status: New order status
            
        Returns:
            Notification: The created notification
        """
        return await self.create_notification(
            db=db,
            user_id=user_id,
            type="order_status_change",
            title="Order Status Updated",
            content=f"Your order status has been changed to: {new_status}",
            related_entity_type="order",
            related_entity_id=order_id
        )
    
    async def notify_milestone_submitted(
        self,
        db: AsyncSession,
        assignee_id: int,
        assignment_id: int,
        milestone_title: str
    ) -> Notification:
        """
        Notify assignee when their milestone is submitted.
        
        Args:
            db: Database session
            assignee_id: User ID of the assignee
            assignment_id: Assignment ID
            milestone_title: Title of the milestone
            
        Returns:
            Notification: The created notification
        """
        return await self.create_notification(
            db=db,
            user_id=assignee_id,
            type="assignment_milestone_submitted",
            title="Milestone Submitted",
            content=f"Your milestone '{milestone_title}' has been submitted",
            related_entity_type="assignment",
            related_entity_id=assignment_id
        )
    
    async def notify_milestone_reviewed(
        self,
        self_obj,
        db: AsyncSession,
        submitter_id: int,
        milestone_id: int,
        status: str
    ) -> Notification:
        """
        Notify submitter when their milestone is reviewed.
        
        Args:
            db: Database session
            submitter_id: User ID of the submitter
            milestone_id: Milestone ID
            status: Review status (approved/rejected)
            
        Returns:
            Notification: The created notification
        """
        return await self.create_notification(
            db=db,
            user_id=submitter_id,
            type="assignment_milestone_reviewed",
            title="Milestone Reviewed",
            content=f"Your milestone has been {status}",
            related_entity_type="milestone",
            related_entity_id=milestone_id
        )
    
    async def notify_agent_message(
        self,
        db: AsyncSession,
        user_id: int,
        agent_type: str,
        message_preview: str
    ) -> Notification:
        """
        Notify user when they receive a message from an agent.
        
        Args:
            db: Database session
            user_id: User ID to notify
            agent_type: Type of agent (e.g., 'career', 'demand')
            message_preview: Preview of the agent message
            
        Returns:
            Notification: The created notification
        """
        return await self.create_notification(
            db=db,
            user_id=user_id,
            type="agent_message",
            title=f"Message from {agent_type.capitalize()} Agent",
            content=message_preview,
            related_entity_type="agent",
            related_entity_id=None
        )
    
    # WeChat Subscription Message Integration
    
    async def send_wechat_subscription(
        self,
        user_id: int,
        template_id: str,
        data: Dict[str, Any]
    ) -> bool:
        """
        Send WeChat subscription message to user.
        
        This is a mock/stub implementation for Phase 1.
        Actual WeChat API integration will be implemented in Phase 2.
        
        Args:
            user_id: User ID to send message to
            template_id: WeChat template ID
            data: Template data
            
        Returns:
            bool: True if message was queued/sent successfully
        """
        # TODO: Implement actual WeChat API integration in Phase 2
        # For now, just log the message
        logger.info(
            f"[WeChat Subscription] Would send to user_id={user_id}, "
            f"template_id={template_id}, data={data}"
        )
        return True


# Service instance
notification_service = NotificationService()
