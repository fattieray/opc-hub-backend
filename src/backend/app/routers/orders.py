"""
Orders router for managing orders and their lifecycle.
"""
import logging
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import (
    get_current_user,
    get_current_enterprise_user,
    get_optional_user_id
)
from app.core.exceptions import NotFoundException, ForbiddenException, ValidationException, ConflictException
from app.models.user import User
from app.schemas.order import OrderCreate, OrderUpdate, OrderFilter, OrderListItem, OrderDetail
from app.schemas.application import ApplicationCreate, ApplicationResponse
from app.schemas.assignment import AssignmentCreate, AssignmentResponse
from app.schemas.common import SuccessResponse, PaginatedResponse
from app.services.order_service import OrderService

logger = logging.getLogger(__name__)

router = APIRouter()


def get_order_service(db: AsyncSession = Depends(get_db)) -> OrderService:
    """Dependency to get OrderService instance."""
    return OrderService(db)


@router.get("", response_model=PaginatedResponse)
async def list_orders(
    category: Optional[str] = Query(None, description="Filter by category"),
    budget_min: Optional[float] = Query(None, description="Minimum budget"),
    budget_max: Optional[float] = Query(None, description="Maximum budget"),
    status: Optional[str] = Query(None, description="Order status"),
    sort_by: str = Query("newest", description="Sort by: newest, budget_high, deadline_soon"),
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(20, ge=1, le=100, description="Items per page"),
    user_id: Optional[int] = Depends(get_optional_user_id),
    service: OrderService = Depends(get_order_service)
):
    """
    List orders with filtering and pagination.
    
    Public endpoint - optional auth for personalized results (has_applied flag).
    """
    filters = OrderFilter(
        category=category,
        budget_min=budget_min,
        budget_max=budget_max,
        status=status,
        sort_by=sort_by,
        page=page,
        page_size=page_size
    )
    
    items, total = await service.list_orders(filters, user_id)
    
    total_pages = (total + page_size - 1) // page_size
    
    return PaginatedResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages
    )


@router.get("/me", response_model=list)
async def get_my_orders(
    status: Optional[str] = Query(None, description="Filter by status"),
    current_user: User = Depends(get_current_user),
    service: OrderService = Depends(get_order_service)
):
    """
    Get current user's orders based on their role.
    
    - Enterprise: Returns orders they posted
    - Learner: Returns orders they applied to
    """
    orders = await service.get_user_orders(
        user_id=current_user.id,
        role=current_user.role,
        status=status
    )
    return orders


@router.get("/{order_id}", response_model=OrderDetail)
async def get_order_detail(
    order_id: int,
    user_id: Optional[int] = Depends(get_optional_user_id),
    service: OrderService = Depends(get_order_service)
):
    """
    Get detailed information about a specific order.
    
    Includes enterprise info, application count, and assignment if exists.
    Optional auth for has_applied flag.
    """
    order = await service.get_order_detail(order_id, user_id)
    return order


@router.post("", response_model=OrderDetail, status_code=status.HTTP_201_CREATED)
async def create_order(
    data: OrderCreate,
    current_user: User = Depends(get_current_enterprise_user),
    service: OrderService = Depends(get_order_service)
):
    """
    Create a new order.
    
    Only enterprise users can create orders.
    """
    order = await service.create_order(
        enterprise_id=current_user.id,
        data=data
    )
    
    # Return full detail
    return await service.get_order_detail(order.id, current_user.id)


@router.put("/{order_id}", response_model=OrderDetail)
async def update_order(
    order_id: int,
    data: OrderUpdate,
    current_user: User = Depends(get_current_enterprise_user),
    service: OrderService = Depends(get_order_service)
):
    """
    Update an order.
    
    Only the order owner (enterprise) can update.
    Status transitions are validated.
    """
    await service.update_order(
        order_id=order_id,
        enterprise_id=current_user.id,
        data=data
    )
    
    return await service.get_order_detail(order_id, current_user.id)


@router.post("/{order_id}/apply", response_model=SuccessResponse, status_code=status.HTTP_201_CREATED)
async def apply_for_order(
    order_id: int,
    data: ApplicationCreate,
    current_user: User = Depends(get_current_user),
    service: OrderService = Depends(get_order_service)
):
    """
    Apply for an order.
    
    Only learners/OPCs can apply. Order must be open.
    """
    if current_user.role not in ['learner']:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Only learners can apply for orders"
        )
    
    await service.apply_for_order(
        order_id=order_id,
        opc_user_id=current_user.id,
        data=data
    )
    
    return SuccessResponse(message="Application submitted successfully")


@router.get("/{order_id}/applications", response_model=list)
async def get_order_applications(
    order_id: int,
    current_user: User = Depends(get_current_enterprise_user),
    service: OrderService = Depends(get_order_service)
):
    """
    Get applications for an order.
    
    Only the order owner can view applications.
    """
    applications = await service.get_order_applications(
        order_id=order_id,
        enterprise_id=current_user.id
    )
    return applications


@router.post("/{order_id}/assignments", response_model=AssignmentResponse, status_code=status.HTTP_201_CREATED)
async def create_assignment(
    order_id: int,
    data: AssignmentCreate,
    current_user: User = Depends(get_current_enterprise_user),
    service: OrderService = Depends(get_order_service)
):
    """
    Create an assignment from an accepted application.
    
    Only order owner can create assignment.
    """
    # Ensure order_id in path matches data
    if data.order_id != order_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Order ID mismatch"
        )
    
    assignment = await service.create_assignment(
        data=data,
        enterprise_id=current_user.id
    )
    
    # Build response
    return {
        'id': assignment.id,
        'order_id': assignment.order_id,
        'opc_user_id': assignment.opc_user_id,
        'opc_name': None,  # Will be populated by frontend or additional query
        'agreed_budget': float(assignment.agreed_budget) if assignment.agreed_budget else None,
        'agreed_timeline_days': assignment.agreed_timeline_days,
        'status': assignment.status,
        'start_date': assignment.start_date,
        'deadline_date': assignment.deadline_date,
        'completed_at': assignment.completed_at,
        'milestones': []
    }
