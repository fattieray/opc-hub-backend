"""
Applications router for managing user applications.
"""
import logging
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import (
    get_current_user,
    get_current_enterprise_user,
    get_optional_user_id
)
from app.core.exceptions import NotFoundException, ForbiddenException
from app.models.user import User
from app.schemas.application import (
    ApplicationResponse,
    ApplicationStatusUpdate,
    ApplicationWithOrderResponse
)
from app.schemas.common import SuccessResponse
from app.services.order_service import OrderService

logger = logging.getLogger(__name__)

router = APIRouter()


def get_order_service(db: AsyncSession = Depends(get_db)) -> OrderService:
    """Dependency to get OrderService instance."""
    return OrderService(db)


@router.get("/me", response_model=list)
async def get_my_applications(
    status: Optional[str] = None,
    current_user: User = Depends(get_current_user),
    service: OrderService = Depends(get_order_service)
):
    """
    Get current user's applications with order information.
    
    Returns applications submitted by the current user (learner/OPC).
    """
    applications = await service.get_user_applications(
        user_id=current_user.id,
        status=status
    )
    return applications


@router.put("/{application_id}/status", response_model=ApplicationResponse)
async def update_application_status(
    application_id: int,
    data: ApplicationStatusUpdate,
    current_user: User = Depends(get_current_enterprise_user),
    service: OrderService = Depends(get_order_service)
):
    """
    Accept or reject an application.
    
    Only the order owner (enterprise) can update application status.
    Status must be 'accepted' or 'rejected'.
    """
    application = await service.update_application_status(
        application_id=application_id,
        enterprise_id=current_user.id,
        status=data.status
    )
    
    return {
        'id': application.id,
        'order_id': application.order_id,
        'opc_user_id': application.opc_user_id,
        'opc_name': None,
        'opc_avatar': None,
        'opc_rating': None,
        'opc_skills': None,
        'proposal_text': application.proposal_text,
        'timeline_proposed': application.timeline_proposed,
        'budget_proposed': float(application.budget_proposed) if application.budget_proposed else None,
        'status': application.status,
        'match_score': float(application.match_score) if application.match_score else None,
        'applied_at': application.applied_at
    }
