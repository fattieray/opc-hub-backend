"""
User router for handling user profile endpoints.
"""
import logging
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_active_user
from app.core.exceptions import (
    NotFoundException,
    ForbiddenException,
    raise_not_found,
    raise_forbidden
)
from app.schemas.user import (
    UserProfileResponse,
    UserProfileUpdate,
    UserUpdate,
    RoleUpdateRequest,
    SkillsUpdateRequest,
    SkillsResponse,
    UserWithProfileResponse
)
from app.schemas.common import SuccessResponse
from app.services.user_service import user_service
from app.models.user import User

logger = logging.getLogger(__name__)

router = APIRouter()


def check_ownership(current_user: User, target_user_id: int):
    """Check if current user owns the resource."""
    if current_user.id != target_user_id:
        raise_forbidden("You can only modify your own profile")


@router.get("/{user_id}/profile", response_model=UserWithProfileResponse)
async def get_user_profile(
    user_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get user profile by user ID.
    
    Users can view their own profile or public profiles of others.
    """
    try:
        user = await user_service.get_user_with_profile(user_id, db)
        # Load profile relationship
        await db.refresh(user, ['profile'])
        return UserWithProfileResponse.model_validate(user)
    except NotFoundException:
        raise_not_found("User not found")
    except Exception as e:
        logger.error(f"Get profile error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get profile"
        )


@router.put("/{user_id}/profile", response_model=UserProfileResponse)
async def update_user_profile(
    user_id: int,
    data: UserProfileUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Update user profile.
    
    Only the owner can update their profile.
    """
    check_ownership(current_user, user_id)
    
    try:
        profile = await user_service.update_profile(
            user_id=user_id,
            data=data.model_dump(exclude_unset=True),
            db=db
        )
        return UserProfileResponse.model_validate(profile)
    except NotFoundException:
        raise_not_found("User profile not found")
    except Exception as e:
        logger.error(f"Update profile error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update profile"
        )


@router.get("/{user_id}/skills", response_model=SkillsResponse)
async def get_user_skills(
    user_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get user skills.
    """
    try:
        profile = await user_service.get_profile(user_id, db)
        return SkillsResponse(
            skills=profile.skills,
            experience_level=profile.experience_level
        )
    except NotFoundException:
        raise_not_found("User profile not found")
    except Exception as e:
        logger.error(f"Get skills error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get skills"
        )


@router.post("/{user_id}/skills", response_model=UserProfileResponse)
async def update_user_skills(
    user_id: int,
    request: SkillsUpdateRequest,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Update user skills (merge with existing).
    
    Only the owner can update their skills.
    """
    check_ownership(current_user, user_id)
    
    try:
        profile = await user_service.update_skills(
            user_id=user_id,
            skills=request.skills,
            db=db
        )
        return UserProfileResponse.model_validate(profile)
    except NotFoundException:
        raise_not_found("User profile not found")
    except Exception as e:
        logger.error(f"Update skills error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update skills"
        )


@router.put("/{user_id}/role", response_model=SuccessResponse)
async def update_user_role(
    user_id: int,
    request: RoleUpdateRequest,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Switch user role between learner and enterprise.
    
    Only the owner can change their role.
    """
    check_ownership(current_user, user_id)
    
    try:
        await user_service.update_role(
            user_id=user_id,
            role=request.role,
            db=db
        )
        return SuccessResponse(message=f"Role updated to {request.role}")
    except NotFoundException:
        raise_not_found("User not found")
    except ForbiddenException as e:
        raise_forbidden(str(e))
    except Exception as e:
        logger.error(f"Update role error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update role"
        )


@router.put("/{user_id}", response_model=UserWithProfileResponse)
async def update_user_info(
    user_id: int,
    data: UserUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Update user basic information (name, avatar).
    
    Only the owner can update their info.
    """
    check_ownership(current_user, user_id)
    
    try:
        user = await user_service.update_user(
            user_id=user_id,
            data=data.model_dump(exclude_unset=True),
            db=db
        )
        # Load profile relationship
        await db.refresh(user, ['profile'])
        return UserWithProfileResponse.model_validate(user)
    except NotFoundException:
        raise_not_found("User not found")
    except Exception as e:
        logger.error(f"Update user error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to update user"
        )
