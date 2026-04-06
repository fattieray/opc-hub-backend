"""
User and profile schemas for request/response models.
"""
from datetime import datetime
from decimal import Decimal
from typing import Optional, Any
from pydantic import BaseModel, ConfigDict


class UserProfileResponse(BaseModel):
    """Response model for user profile information."""
    id: int
    user_id: int
    bio: Optional[str]
    skills: Optional[dict]
    experience_level: str
    verified: bool
    rating: Decimal
    total_orders: int
    completed_orders: int
    location: Optional[str]
    hourly_rate: Optional[Decimal]
    assessment_results: Optional[dict]
    
    model_config = ConfigDict(from_attributes=True)


class UserProfileUpdate(BaseModel):
    """Request model for updating user profile."""
    bio: Optional[str] = None
    skills: Optional[dict] = None
    experience_level: Optional[str] = None
    location: Optional[str] = None
    hourly_rate: Optional[float] = None


class UserUpdate(BaseModel):
    """Request model for updating user basic information."""
    name: Optional[str] = None
    avatar_url: Optional[str] = None


class RoleUpdateRequest(BaseModel):
    """Request model for switching user role."""
    role: str  # 'learner' or 'enterprise'


class SkillsUpdateRequest(BaseModel):
    """Request model for updating user skills."""
    skills: dict  # {"SEO": 85, "Content": 80}


class UserWithProfileResponse(BaseModel):
    """Response model for user with profile information."""
    id: int
    name: Optional[str]
    avatar_url: Optional[str]
    phone: Optional[str]
    role: str
    status: str
    created_at: datetime
    profile: Optional[UserProfileResponse]
    
    model_config = ConfigDict(from_attributes=True)


class SkillsResponse(BaseModel):
    """Response model for user skills."""
    skills: Optional[dict]
    experience_level: str
