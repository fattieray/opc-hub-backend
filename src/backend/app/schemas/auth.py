"""
Authentication schemas for request/response models.
"""
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict


class WeChatLoginRequest(BaseModel):
    """Request model for WeChat mini-program login."""
    code: str  # wx.login() code


class PhoneLoginRequest(BaseModel):
    """Request model for phone + password login."""
    phone: str
    password: str


class TokenResponse(BaseModel):
    """Response model for successful authentication."""
    access_token: str
    token_type: str = "bearer"
    user_id: int
    role: str
    is_new_user: bool = False


class UserResponse(BaseModel):
    """Response model for user information."""
    id: int
    name: Optional[str]
    avatar_url: Optional[str]
    phone: Optional[str]
    role: str
    status: str
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


class RegisterRequest(BaseModel):
    """Request model for user registration."""
    phone: str
    password: str
    name: Optional[str] = None


class LogoutRequest(BaseModel):
    """Request model for logout (for logging purposes)."""
    token: Optional[str] = None
