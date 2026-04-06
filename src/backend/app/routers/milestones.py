"""
Milestones router for managing milestone submissions and reviews.
"""
import logging

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_user, get_current_enterprise_user
from app.core.exceptions import NotFoundException, ForbiddenException
from app.models.user import User
from app.schemas.assignment import (
    MilestoneResponse,
    MilestoneSubmission,
    MilestoneReview
)
from app.schemas.common import SuccessResponse
from app.services.order_service import OrderService

logger = logging.getLogger(__name__)

router = APIRouter()


def get_order_service(db: AsyncSession = Depends(get_db)) -> OrderService:
    """Dependency to get OrderService instance."""
    return OrderService(db)


@router.post("/{milestone_id}/submit", response_model=MilestoneResponse)
async def submit_milestone(
    milestone_id: int,
    data: MilestoneSubmission,
    current_user: User = Depends(get_current_user),
    service: OrderService = Depends(get_order_service)
):
    """
    Submit milestone delivery.
    
    Only the assigned OPC can submit milestones.
    Milestone must be in pending, in_progress, or rejected status.
    """
    if current_user.role not in ['learner']:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only learners can submit milestones"
        )
    
    milestone = await service.submit_milestone(
        milestone_id=milestone_id,
        opc_user_id=current_user.id,
        data=data
    )
    
    return {
        'id': milestone.id,
        'assignment_id': milestone.assignment_id,
        'sequence_number': milestone.sequence_number,
        'title': milestone.title,
        'requirements': milestone.requirements,
        'due_date': milestone.due_date,
        'status': milestone.status,
        'submitted_at': milestone.submitted_at,
        'approved_at': milestone.approved_at,
        'reviewer_feedback': milestone.reviewer_feedback
    }


@router.put("/{milestone_id}/review", response_model=MilestoneResponse)
async def review_milestone(
    milestone_id: int,
    data: MilestoneReview,
    current_user: User = Depends(get_current_enterprise_user),
    service: OrderService = Depends(get_order_service)
):
    """
    Approve or reject a milestone submission.
    
    Only the order owner (enterprise) can review milestones.
    Status must be 'approved' or 'rejected'.
    
    If all milestones are approved, the assignment and order are marked as completed.
    """
    milestone = await service.review_milestone(
        milestone_id=milestone_id,
        enterprise_id=current_user.id,
        data=data
    )
    
    return {
        'id': milestone.id,
        'assignment_id': milestone.assignment_id,
        'sequence_number': milestone.sequence_number,
        'title': milestone.title,
        'requirements': milestone.requirements,
        'due_date': milestone.due_date,
        'status': milestone.status,
        'submitted_at': milestone.submitted_at,
        'approved_at': milestone.approved_at,
        'reviewer_feedback': milestone.reviewer_feedback
    }
