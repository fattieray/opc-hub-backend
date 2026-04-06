"""
Check-ins router for managing user attendance and study tracking.
"""
import logging
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import (
    get_current_user,
    get_current_active_user
)
from app.core.exceptions import NotFoundException, ForbiddenException, ValidationException, ConflictException
from app.models.user import User
from app.models.group_buy_member import GroupBuyMember
from app.schemas.checkin import (
    CheckInCreate, CheckInResponse, CheckInStats,
    CheckInRuleCreate, CheckInRuleResponse, AttendanceReport,
    CheckInVerify
)
from app.schemas.common import SuccessResponse, PaginatedResponse
from app.services.checkin_service import CheckInService

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/checkins", tags=["checkins"])


def get_checkin_service(db: AsyncSession = Depends(get_db)) -> CheckInService:
    """Dependency to get CheckInService instance."""
    return CheckInService(db)


@router.post("", response_model=CheckInResponse, status_code=status.HTTP_201_CREATED)
async def record_check_in(
    data: CheckInCreate,
    current_user: User = Depends(get_current_active_user),
    service: CheckInService = Depends(get_checkin_service)
):
    """
    Record a new check-in.
    
    Validates group_buy/assignment exists, prevents duplicate same-day check-ins.
    Requires authentication.
    """
    check_in = await service.record_check_in(
        user_id=current_user.id,
        data=data
    )
    return check_in


@router.get("/history", response_model=PaginatedResponse)
async def get_check_in_history(
    group_buy_id: Optional[int] = Query(None, description="Filter by group buy ID"),
    assignment_id: Optional[int] = Query(None, description="Filter by assignment ID"),
    skip: int = Query(0, ge=0, description="Number of items to skip"),
    limit: int = Query(20, ge=1, le=100, description="Items per page"),
    current_user: User = Depends(get_current_user),
    service: CheckInService = Depends(get_checkin_service)
):
    """
    Get check-in history for current user.
    
    Filtered by group_buy_id or assignment_id if provided.
    Requires authentication.
    """
    items, total = await service.get_check_in_history(
        user_id=current_user.id,
        group_buy_id=group_buy_id,
        assignment_id=assignment_id,
        skip=skip,
        limit=limit
    )
    
    total_pages = (total + limit - 1) // limit if limit > 0 else 1
    
    return PaginatedResponse(
        items=items,
        total=total,
        page=(skip // limit) + 1,
        page_size=limit,
        total_pages=total_pages
    )


@router.get("/stats/{group_buy_id}", response_model=CheckInStats)
async def get_attendance_stats(
    group_buy_id: int,
    current_user: User = Depends(get_current_user),
    service: CheckInService = Depends(get_checkin_service)
):
    """
    Get attendance statistics for current user in a group buy.
    
    Returns total check-ins, missed days, attendance rate, and streaks.
    Requires authentication.
    """
    stats = await service.get_attendance_stats(
        user_id=current_user.id,
        group_buy_id=group_buy_id
    )
    return stats


@router.get("/report/{group_buy_id}", response_model=AttendanceReport)
async def get_attendance_report(
    group_buy_id: int,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    service: CheckInService = Depends(get_checkin_service)
):
    """
    Get attendance report for a group buy.
    
    Returns per-member statistics and overall attendance rate.
    Requires authentication and leader/admin role.
    """
    from sqlalchemy import select, and_
    
    # Check if user is leader or admin
    member_result = await db.execute(
        select(GroupBuyMember).where(
            and_(
                GroupBuyMember.group_buy_id == group_buy_id,
                GroupBuyMember.user_id == current_user.id,
                GroupBuyMember.status == 'active'
            )
        )
    )
    member = member_result.scalar_one_or_none()
    
    if not member or (member.role != 'leader' and current_user.role != 'admin'):
        raise ForbiddenException("Only group leaders or admins can view attendance reports")
    
    report = await service.get_attendance_report(group_buy_id)
    return report


@router.post("/rules", response_model=CheckInRuleResponse, status_code=status.HTTP_201_CREATED)
async def create_check_in_rule(
    data: CheckInRuleCreate,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    service: CheckInService = Depends(get_checkin_service)
):
    """
    Create a check-in rule for a group buy or assignment.
    
    Requires authentication and leader/admin role for the group.
    """
    # Check permissions if group_buy_id provided
    if data.group_buy_id:
        from sqlalchemy import select, and_
        
        member_result = await db.execute(
            select(GroupBuyMember).where(
                and_(
                    GroupBuyMember.group_buy_id == data.group_buy_id,
                    GroupBuyMember.user_id == current_user.id,
                    GroupBuyMember.status == 'active'
                )
            )
        )
        member = member_result.scalar_one_or_none()
        
        if not member or (member.role != 'leader' and current_user.role != 'admin'):
            raise ForbiddenException("Only group leaders or admins can create check-in rules")
    
    rule = await service.create_check_in_rule(data)
    return rule


@router.put("/{checkin_id}/verify", response_model=CheckInResponse)
async def verify_check_in(
    checkin_id: int,
    data: CheckInVerify,
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db),
    service: CheckInService = Depends(get_checkin_service)
):
    """
    Verify or reject a check-in.
    
    Requires authentication and leader/admin role for the associated group.
    """
    from sqlalchemy import select, and_
    
    # Get check-in to find group
    checkin_result = await db.execute(
        select(CheckIn).where(CheckIn.id == checkin_id)
    )
    check_in = checkin_result.scalar_one_or_none()
    
    if not check_in:
        raise NotFoundException(f"Check-in {checkin_id} not found")
    
    # Check permissions if associated with a group
    if check_in.group_buy_id:
        member_result = await db.execute(
            select(GroupBuyMember).where(
                and_(
                    GroupBuyMember.group_buy_id == check_in.group_buy_id,
                    GroupBuyMember.user_id == current_user.id,
                    GroupBuyMember.status == 'active'
                )
            )
        )
        member = member_result.scalar_one_or_none()
        
        if not member or (member.role != 'leader' and current_user.role != 'admin'):
            raise ForbiddenException("Only group leaders or admins can verify check-ins")
    elif current_user.role != 'admin':
        # If not associated with a group, only admins can verify
        raise ForbiddenException("Only admins can verify this check-in")
    
    verified_checkin = await service.verify_check_in(
        checkin_id=checkin_id,
        verifier_id=current_user.id,
        status=data.status
    )
    return verified_checkin
