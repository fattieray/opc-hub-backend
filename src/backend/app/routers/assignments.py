"""
Assignments router for managing project assignments.
"""
import logging

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_user, get_current_enterprise_user
from app.core.exceptions import NotFoundException, ForbiddenException
from app.models.user import User
from app.schemas.assignment import (
    AssignmentCreate,
    AssignmentResponse,
    AssignmentStatusUpdate,
    MilestoneResponse
)
from app.schemas.common import SuccessResponse
from app.services.order_service import OrderService

logger = logging.getLogger(__name__)

router = APIRouter()


def get_order_service(db: AsyncSession = Depends(get_db)) -> OrderService:
    """Dependency to get OrderService instance."""
    return OrderService(db)


@router.post("", response_model=AssignmentResponse, status_code=status.HTTP_201_CREATED)
async def create_assignment(
    data: AssignmentCreate,
    current_user: User = Depends(get_current_enterprise_user),
    service: OrderService = Depends(get_order_service)
):
    """
    Create an assignment from an accepted application.
    
    Only enterprise users who own the order can create assignments.
    """
    assignment = await service.create_assignment(
        data=data,
        enterprise_id=current_user.id
    )
    
    # Get full assignment details
    assignment_detail = await service.get_assignment(
        assignment_id=assignment.id,
        user_id=current_user.id
    )
    
    return assignment_detail


@router.get("/{assignment_id}", response_model=AssignmentResponse)
async def get_assignment(
    assignment_id: int,
    current_user: User = Depends(get_current_user),
    service: OrderService = Depends(get_order_service)
):
    """
    Get assignment details with milestones.
    
    Only participants (assigned OPC or order owner) can view.
    """
    assignment = await service.get_assignment(
        assignment_id=assignment_id,
        user_id=current_user.id
    )
    return assignment


@router.put("/{assignment_id}/status", response_model=AssignmentResponse)
async def update_assignment_status(
    assignment_id: int,
    data: AssignmentStatusUpdate,
    current_user: User = Depends(get_current_user),
    service: OrderService = Depends(get_order_service)
):
    """
    Update assignment status.
    
    Only participants (assigned OPC or order owner) can update.
    Valid transitions:
    - pending_start -> active, cancelled
    - active -> completed, disputed, cancelled
    - disputed -> active, completed, cancelled
    """
    assignment = await service.update_assignment_status(
        assignment_id=assignment_id,
        user_id=current_user.id,
        status=data.status
    )
    
    # Get full details
    assignment_detail = await service.get_assignment(
        assignment_id=assignment.id,
        user_id=current_user.id
    )
    
    return assignment_detail


@router.get("/{assignment_id}/milestones", response_model=list)
async def get_assignment_milestones(
    assignment_id: int,
    current_user: User = Depends(get_current_user),
    service: OrderService = Depends(get_order_service)
):
    """
    Get milestones for an assignment.
    
    Only participants (assigned OPC or order owner) can view.
    """
    milestones = await service.get_assignment_milestones(
        assignment_id=assignment_id,
        user_id=current_user.id
    )
    return milestones
