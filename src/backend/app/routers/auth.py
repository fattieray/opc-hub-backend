"""
Authentication router for handling auth endpoints.
"""
import logging
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.security import create_access_token
from app.core.dependencies import get_current_user
from app.core.exceptions import (
    UnauthorizedException,
    ConflictException,
    raise_unauthorized,
    raise_conflict
)
from app.schemas.auth import (
    WeChatLoginRequest,
    PhoneLoginRequest,
    RegisterRequest,
    LogoutRequest,
    TokenResponse,
    UserResponse
)
from app.schemas.user import UserWithProfileResponse as UserProfileSchema
from app.schemas.common import SuccessResponse
from app.services.auth_service import auth_service
from app.services.user_service import user_service
from app.models.user import User

logger = logging.getLogger(__name__)

router = APIRouter()


@router.post("/wechat-login", response_model=TokenResponse)
async def wechat_login(
    request: WeChatLoginRequest,
    db: AsyncSession = Depends(get_db)
):
    """
    WeChat mini-program login endpoint.
    
    Receives code from wx.login() and returns JWT token.
    Creates new user if not exists.
    """
    try:
        user, is_new = await auth_service.wechat_login(request.code, db)
        
        # Create JWT token
        token_data = {
            "sub": str(user.id),
            "role": user.role
        }
        access_token = create_access_token(token_data)
        
        return TokenResponse(
            access_token=access_token,
            user_id=user.id,
            role=user.role,
            is_new_user=is_new
        )
    except Exception as e:
        logger.error(f"WeChat login error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Login failed"
        )


@router.post("/phone-login", response_model=TokenResponse)
async def phone_login(
    request: PhoneLoginRequest,
    db: AsyncSession = Depends(get_db)
):
    """
    Phone + password login endpoint.
    
    Authenticates user by phone number and password.
    """
    try:
        user = await auth_service.phone_login(request.phone, request.password, db)
        
        # Create JWT token
        token_data = {
            "sub": str(user.id),
            "role": user.role
        }
        access_token = create_access_token(token_data)
        
        return TokenResponse(
            access_token=access_token,
            user_id=user.id,
            role=user.role,
            is_new_user=False
        )
    except UnauthorizedException:
        raise_unauthorized("Invalid phone number or password")
    except Exception as e:
        logger.error(f"Phone login error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Login failed"
        )


@router.post("/register", response_model=TokenResponse)
async def register(
    request: RegisterRequest,
    db: AsyncSession = Depends(get_db)
):
    """
    User registration endpoint.
    
    Creates new user with phone number and password.
    """
    try:
        user = await auth_service.register(
            phone=request.phone,
            password=request.password,
            db=db,
            name=request.name
        )
        
        # Create JWT token
        token_data = {
            "sub": str(user.id),
            "role": user.role
        }
        access_token = create_access_token(token_data)
        
        return TokenResponse(
            access_token=access_token,
            user_id=user.id,
            role=user.role,
            is_new_user=True
        )
    except ConflictException:
        raise_conflict("Phone number already registered")
    except Exception as e:
        logger.error(f"Registration error: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Registration failed"
        )


@router.post("/logout", response_model=SuccessResponse)
async def logout(
    request: LogoutRequest = None,
    current_user: User = Depends(get_current_user)
):
    """
    Logout endpoint.
    
    JWT is stateless, so this is mainly for logging purposes.
    Client should delete the token.
    """
    logger.info(f"User logged out: user_id={current_user.id}")
    return SuccessResponse(message="Logged out successfully")


@router.get("/me", response_model=UserResponse)
async def get_current_user_info(
    current_user: User = Depends(get_current_user)
):
    """
    Get current authenticated user information.
    """
    return UserResponse.model_validate(current_user)


@router.get("/me/profile", response_model=UserProfileSchema)
async def get_current_user_profile(
    current_user: User = Depends(get_current_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get current authenticated user with profile information.
    """
    # Load profile
    await db.refresh(current_user, ['profile'])
    
    return UserProfileSchema.model_validate(current_user)
