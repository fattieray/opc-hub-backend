"""
User service for handling user profile operations.
"""
import logging
from typing import Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models.user import User
from app.models.user_profile import UserProfile
from app.core.exceptions import NotFoundException, ForbiddenException

logger = logging.getLogger(__name__)


class UserService:
    """Service for handling user operations."""
    
    async def get_profile(
        self,
        user_id: int,
        db: AsyncSession
    ) -> UserProfile:
        """
        Get user profile by user ID.
        
        Args:
            user_id: The user ID
            db: Database session
            
        Returns:
            UserProfile: The user's profile
            
        Raises:
            NotFoundException: If profile not found
        """
        result = await db.execute(
            select(UserProfile).where(UserProfile.user_id == user_id)
        )
        profile = result.scalar_one_or_none()
        
        if not profile:
            raise NotFoundException("User profile not found")
        
        return profile
    
    async def update_profile(
        self,
        user_id: int,
        data: dict,
        db: AsyncSession
    ) -> UserProfile:
        """
        Update user profile.
        
        Args:
            user_id: The user ID
            data: Dictionary of fields to update
            db: Database session
            
        Returns:
            UserProfile: The updated profile
            
        Raises:
            NotFoundException: If profile not found
        """
        result = await db.execute(
            select(UserProfile).where(UserProfile.user_id == user_id)
        )
        profile = result.scalar_one_or_none()
        
        if not profile:
            raise NotFoundException("User profile not found")
        
        # Update allowed fields
        allowed_fields = ['bio', 'skills', 'experience_level', 'location', 'hourly_rate']
        for field in allowed_fields:
            if field in data and data[field] is not None:
                setattr(profile, field, data[field])
        
        await db.commit()
        await db.refresh(profile)
        
        logger.info(f"Updated profile for user_id={user_id}")
        return profile
    
    async def update_skills(
        self,
        user_id: int,
        skills: dict,
        db: AsyncSession
    ) -> UserProfile:
        """
        Update user skills (merge with existing).
        
        Args:
            user_id: The user ID
            skills: Dictionary of skills to update
            db: Database session
            
        Returns:
            UserProfile: The updated profile
            
        Raises:
            NotFoundException: If profile not found
        """
        result = await db.execute(
            select(UserProfile).where(UserProfile.user_id == user_id)
        )
        profile = result.scalar_one_or_none()
        
        if not profile:
            raise NotFoundException("User profile not found")
        
        # Merge skills
        if profile.skills is None:
            profile.skills = {}
        
        profile.skills.update(skills)
        
        await db.commit()
        await db.refresh(profile)
        
        logger.info(f"Updated skills for user_id={user_id}")
        return profile
    
    async def update_role(
        self,
        user_id: int,
        role: str,
        db: AsyncSession
    ) -> User:
        """
        Update user role.
        
        Args:
            user_id: The user ID
            role: New role ('learner' or 'enterprise')
            db: Database session
            
        Returns:
            User: The updated user
            
        Raises:
            NotFoundException: If user not found
            ForbiddenException: If role is invalid
        """
        if role not in ['learner', 'enterprise']:
            raise ForbiddenException("Invalid role. Must be 'learner' or 'enterprise'")
        
        result = await db.execute(
            select(User).where(User.id == user_id)
        )
        user = result.scalar_one_or_none()
        
        if not user:
            raise NotFoundException("User not found")
        
        user.role = role
        await db.commit()
        await db.refresh(user)
        
        logger.info(f"Updated role for user_id={user_id} to {role}")
        return user
    
    async def get_user_with_profile(
        self,
        user_id: int,
        db: AsyncSession
    ) -> User:
        """
        Get user with profile loaded.
        
        Args:
            user_id: The user ID
            db: Database session
            
        Returns:
            User: The user with profile
            
        Raises:
            NotFoundException: If user not found
        """
        result = await db.execute(
            select(User).where(User.id == user_id)
        )
        user = result.scalar_one_or_none()
        
        if not user:
            raise NotFoundException("User not found")
        
        return user
    
    async def update_user(
        self,
        user_id: int,
        data: dict,
        db: AsyncSession
    ) -> User:
        """
        Update user basic information.
        
        Args:
            user_id: The user ID
            data: Dictionary of fields to update
            db: Database session
            
        Returns:
            User: The updated user
            
        Raises:
            NotFoundException: If user not found
        """
        result = await db.execute(
            select(User).where(User.id == user_id)
        )
        user = result.scalar_one_or_none()
        
        if not user:
            raise NotFoundException("User not found")
        
        # Update allowed fields
        allowed_fields = ['name', 'avatar_url']
        for field in allowed_fields:
            if field in data and data[field] is not None:
                setattr(user, field, data[field])
        
        await db.commit()
        await db.refresh(user)
        
        logger.info(f"Updated user info for user_id={user_id}")
        return user


# Service instance
user_service = UserService()
