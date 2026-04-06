"""
Admin router for handling admin operations endpoints.

All endpoints require admin role authentication.
"""
import logging
from datetime import date
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import is_admin
from app.core.exceptions import NotFoundException, ValidationException
from app.schemas.admin import (
    AdminDashboardResponse,
    AgentLogListResponse,
    AgentLogDetail,
    InterventionQueueResponse,
    InterventionItem,
    ResolveInterventionRequest,
    UserManagementResponse,
    UpdateUserStatusRequest,
    OrderOverviewResponse,
    AgentQualityMetricsResponse,
    AgentQualityMetrics,
)
from app.schemas.common import SuccessResponse
from app.services.admin_service import admin_service
from app.models.user import User

logger = logging.getLogger(__name__)

router = APIRouter()


# ============ Dashboard Endpoints ============

@router.get("/dashboard", response_model=AdminDashboardResponse)
async def get_dashboard(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(is_admin)
):
    """
    Get overall statistics for admin dashboard.
    
    Returns aggregate counts for users, orders, courses, and assignments.
    Requires admin role.
    """
    try:
        stats = await admin_service.get_dashboard_stats(db)
        return AdminDashboardResponse(**stats)
    except Exception as e:
        logger.error(f"Get dashboard stats error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get dashboard statistics"
        )


# ============ Agent Management Endpoints ============

@router.get("/agent-logs", response_model=AgentLogListResponse)
async def list_agent_logs(
    agent_type: Optional[str] = Query(None, description="Filter by agent type (career, sales, demand, pm)"),
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(20, ge=1, le=100, description="Items per page"),
    date_from: Optional[date] = Query(None, description="Filter from date"),
    date_to: Optional[date] = Query(None, description="Filter to date"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(is_admin)
):
    """
    List agent logs with filtering options.
    
    Supports filtering by agent type and date range.
    Results are paginated and ordered by most recent first.
    """
    try:
        result = await admin_service.get_agent_logs(
            db=db,
            agent_type=agent_type,
            page=page,
            page_size=page_size,
            date_from=date_from,
            date_to=date_to
        )
        return AgentLogListResponse(**result)
    except Exception as e:
        logger.error(f"List agent logs error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get agent logs"
        )


@router.get("/agent-logs/{log_id}", response_model=AgentLogDetail)
async def get_agent_log(
    log_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(is_admin)
):
    """
    Get detailed agent log entry.
    
    Returns full log data including input, output, and session information.
    """
    try:
        log = await admin_service.get_agent_log_detail(db, log_id)
        return AgentLogDetail.model_validate(log)
    except NotFoundException as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Get agent log error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get agent log"
        )


@router.get("/interventions", response_model=InterventionQueueResponse)
async def get_intervention_queue(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(20, ge=1, le=100, description="Items per page"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(is_admin)
):
    """
    Get intervention queue.
    
    Returns agent interactions flagged for human review.
    Flags include: error, low_confidence, user_complaint.
    """
    try:
        result = await admin_service.get_intervention_queue(
            db=db,
            page=page,
            page_size=page_size
        )
        return InterventionQueueResponse(**result)
    except Exception as e:
        logger.error(f"Get intervention queue error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get intervention queue"
        )


@router.put("/interventions/{log_id}/resolve", response_model=SuccessResponse)
async def resolve_intervention(
    log_id: int,
    request: ResolveInterventionRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(is_admin)
):
    """
    Resolve an intervention.
    
    Marks an intervention as resolved with a resolution note.
    Clears the error from the agent log.
    """
    try:
        await admin_service.resolve_intervention(
            db=db,
            log_id=log_id,
            resolution_note=request.resolution_note
        )
        return SuccessResponse(message=f"Intervention {log_id} resolved successfully")
    except NotFoundException as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Resolve intervention error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to resolve intervention"
        )


@router.get("/agent-quality", response_model=AgentQualityMetricsResponse)
async def get_agent_quality(
    agent_type: Optional[str] = Query(None, description="Filter by specific agent type"),
    date_from: Optional[date] = Query(None, description="Metrics from date"),
    date_to: Optional[date] = Query(None, description="Metrics to date"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(is_admin)
):
    """
    Get agent quality metrics.
    
    Returns quality statistics for each agent type including:
    - Total sessions and interactions
    - Average turns per session
    - Completion rate
    - Error rate
    - Human override count
    """
    try:
        result = await admin_service.get_agent_quality_metrics(
            db=db,
            agent_type=agent_type,
            date_from=date_from,
            date_to=date_to
        )
        return AgentQualityMetricsResponse(
            metrics=[AgentQualityMetrics(**m) for m in result["metrics"]],
            date_from=result.get("date_from"),
            date_to=result.get("date_to")
        )
    except Exception as e:
        logger.error(f"Get agent quality error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get agent quality metrics"
        )


# ============ User Management Endpoints ============

@router.get("/users", response_model=UserManagementResponse)
async def list_users(
    role: Optional[str] = Query(None, description="Filter by role (learner, enterprise, admin)"),
    status: Optional[str] = Query(None, description="Filter by status (active, suspended)"),
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(20, ge=1, le=100, description="Items per page"),
    search: Optional[str] = Query(None, description="Search by name or phone"),
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(is_admin)
):
    """
    List users with filtering options.
    
    Supports filtering by role, status, and search query.
    Search matches against user name and phone number.
    """
    try:
        result = await admin_service.get_users(
            db=db,
            role=role,
            status=status,
            page=page,
            page_size=page_size,
            search=search
        )
        return UserManagementResponse(**result)
    except Exception as e:
        logger.error(f"List users error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get users"
        )


@router.put("/users/{user_id}/status", response_model=SuccessResponse)
async def update_user_status(
    user_id: int,
    request: UpdateUserStatusRequest,
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(is_admin)
):
    """
    Update user status.
    
    Allows admin to activate or suspend user accounts.
    Status must be 'active' or 'suspended'.
    """
    try:
        await admin_service.update_user_status(
            db=db,
            user_id=user_id,
            new_status=request.status
        )
        return SuccessResponse(message=f"User {user_id} status updated to {request.status}")
    except NotFoundException as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except ValidationException as e:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=str(e)
        )
    except Exception as e:
        logger.error(f"Update user status error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update user status"
        )


# ============ Order Overview Endpoints ============

@router.get("/orders/overview", response_model=OrderOverviewResponse)
async def get_order_overview(
    db: AsyncSession = Depends(get_db),
    current_user: User = Depends(is_admin)
):
    """
    Get order overview by status.
    
    Returns total order count and breakdown by status.
    """
    try:
        result = await admin_service.get_order_overview(db)
        return OrderOverviewResponse(**result)
    except Exception as e:
        logger.error(f"Get order overview error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get order overview"
        )
