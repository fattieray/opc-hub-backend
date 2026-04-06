"""
Group buys router for managing collective purchasing groups.
"""
import logging
from typing import Optional

from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import (
    get_current_user,
    get_current_active_user,
    get_optional_user_id
)
from app.core.exceptions import NotFoundException, ForbiddenException, ValidationException, ConflictException
from app.models.user import User
from app.schemas.group_buy import (
    GroupBuyCreate, GroupBuyResponse, GroupBuyListResponse,
    GroupBuyMemberResponse, GroupBuyJoinRequest, GroupBuyVoteRequest,
    GroupBuyVoteResult, GroupBuyDetailResponse
)
from app.schemas.common import SuccessResponse, PaginatedResponse
from app.services.group_buy_service import GroupBuyService

logger = logging.getLogger(__name__)

router = APIRouter(tags=["group-buys"])


def get_group_buy_service(db: AsyncSession = Depends(get_db)) -> GroupBuyService:
    """Dependency to get GroupBuyService instance."""
    return GroupBuyService(db)


@router.get("", response_model=PaginatedResponse)
async def list_group_buys(
    status: Optional[str] = Query(None, description="Filter by status"),
    category: Optional[str] = Query(None, description="Filter by category"),
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(20, ge=1, le=100, description="Items per page"),
    service: GroupBuyService = Depends(get_group_buy_service)
):
    """
    List group buys with filtering and pagination.
    
    Public endpoint - no authentication required.
    Includes leader info in response.
    """
    items, total = await service.get_group_buys(
        status=status,
        category=category,
        page=page,
        page_size=page_size
    )
    
    total_pages = (total + page_size - 1) // page_size
    
    return PaginatedResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages
    )


@router.get("/my", response_model=PaginatedResponse)
async def get_my_group_buys(
    page: int = Query(1, ge=1, description="Page number"),
    page_size: int = Query(20, ge=1, le=100, description="Items per page"),
    current_user: User = Depends(get_current_user),
    service: GroupBuyService = Depends(get_group_buy_service)
):
    """
    Get current user's group buys.
    
    Returns groups where user is leader or member.
    Requires authentication.
    """
    items, total = await service.get_my_group_buys(
        user_id=current_user.id,
        page=page,
        page_size=page_size
    )
    
    total_pages = (total + page_size - 1) // page_size
    
    return PaginatedResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages
    )


@router.get("/{group_buy_id}", response_model=GroupBuyDetailResponse)
async def get_group_buy_detail(
    group_buy_id: int,
    service: GroupBuyService = Depends(get_group_buy_service)
):
    """
    Get detailed information about a specific group buy.
    
    Includes members list and vote results if applicable.
    Public endpoint - no authentication required.
    """
    group_buy = await service.get_group_buy_detail(group_buy_id)
    return group_buy


@router.post("", response_model=GroupBuyResponse, status_code=status.HTTP_201_CREATED)
async def create_group_buy(
    data: GroupBuyCreate,
    current_user: User = Depends(get_current_active_user),
    service: GroupBuyService = Depends(get_group_buy_service)
):
    """
    Create a new group buy.
    
    Current user becomes the leader. Auto-adds leader as first member.
    Requires authentication.
    """
    group_buy = await service.create_group_buy(
        leader_id=current_user.id,
        data=data
    )
    
    # Return response with leader info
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
            'id': current_user.id,
            'nickname': current_user.name,
            'avatar': current_user.avatar_url
        },
        'created_at': group_buy.created_at,
        'updated_at': group_buy.updated_at
    }


@router.post("/{group_buy_id}/join", response_model=SuccessResponse, status_code=status.HTTP_200_OK)
async def join_group_buy(
    group_buy_id: int,
    data: GroupBuyJoinRequest,
    current_user: User = Depends(get_current_active_user),
    service: GroupBuyService = Depends(get_group_buy_service)
):
    """
    Join a group buy.
    
    Increments member count. If target reached, converts to order.
    Requires authentication.
    """
    await service.join_group_buy(
        group_buy_id=group_buy_id,
        user_id=current_user.id
    )
    
    return SuccessResponse(message="Successfully joined group buy")


@router.delete("/{group_buy_id}/leave", response_model=SuccessResponse)
async def leave_group_buy(
    group_buy_id: int,
    current_user: User = Depends(get_current_active_user),
    service: GroupBuyService = Depends(get_group_buy_service)
):
    """
    Leave a group buy.
    
    Leaders cannot leave. Decrements member count.
    Requires authentication.
    """
    await service.leave_group_buy(
        group_buy_id=group_buy_id,
        user_id=current_user.id
    )
    
    return SuccessResponse(message="Successfully left group buy")


@router.get("/{group_buy_id}/members", response_model=list[GroupBuyMemberResponse])
async def get_group_buy_members(
    group_buy_id: int,
    service: GroupBuyService = Depends(get_group_buy_service)
):
    """
    Get member list for a group buy.
    
    Public endpoint - no authentication required.
    """
    members = await service.get_group_buy_members(group_buy_id)
    return members


@router.post("/{group_buy_id}/vote", response_model=SuccessResponse, status_code=status.HTTP_200_OK)
async def vote_on_application(
    group_buy_id: int,
    data: GroupBuyVoteRequest,
    current_user: User = Depends(get_current_active_user),
    service: GroupBuyService = Depends(get_group_buy_service)
):
    """
    Vote on an application for a group buy.
    
    Only group members can vote. Vote can be 'approve' or 'reject'.
    Requires authentication.
    """
    await service.vote_on_application(
        group_buy_id=group_buy_id,
        user_id=current_user.id,
        application_id=data.application_id,
        vote=data.vote
    )
    
    return SuccessResponse(message="Vote recorded successfully")


@router.get("/{group_buy_id}/vote-results", response_model=list[GroupBuyVoteResult])
async def get_vote_results(
    group_buy_id: int,
    current_user: User = Depends(get_current_user),
    service: GroupBuyService = Depends(get_group_buy_service)
):
    """
    Get vote tally for a group buy.
    
    Returns approve/reject counts per application.
    Requires authentication and group membership.
    """
    # Check user is a member
    from sqlalchemy import select, and_
    from app.models.group_buy_member import GroupBuyMember
    
    result = await service.db.execute(
        select(GroupBuyMember).where(
            and_(
                GroupBuyMember.group_buy_id == group_buy_id,
                GroupBuyMember.user_id == current_user.id,
                GroupBuyMember.status == 'active'
            )
        )
    )
    if not result.scalar_one_or_none():
        raise ForbiddenException("Only group members can view vote results")
    
    results = await service.get_vote_results(group_buy_id)
    return results
