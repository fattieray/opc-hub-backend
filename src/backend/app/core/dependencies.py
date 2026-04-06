"""
Common dependencies for FastAPI endpoints.
Provides reusable dependency injectors.
"""
from typing import Optional
from fastapi import Depends, HTTPException, status
from fastapi.security import HTTPBearer, HTTPAuthorizationCredentials, OAuth2PasswordBearer
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.core.config import settings
from app.core.database import get_db
from app.core.security import decode_access_token, verify_token
from app.models.user import User


# Security scheme for JWT tokens
security = HTTPBearer(auto_error=False)

# OAuth2 scheme for Swagger UI
oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/phone-login", auto_error=False)


async def get_current_user_id(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
    db: AsyncSession = Depends(get_db)
) -> int:
    """
    Dependency to get the current authenticated user's ID from JWT token.
    
    Args:
        credentials: HTTP Authorization credentials containing Bearer token
        db: Database session
        
    Returns:
        int: The current user's ID
        
    Raises:
        HTTPException: If authentication fails
    """
    # DEV_MODE: bypass auth for prototype testing. Must be disabled in production.
    if credentials is None:
        if settings.DEV_MODE:
            return 1  # Return default user_id for dev mode
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    token = credentials.credentials
    payload = decode_access_token(token)
    
    if payload is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    user_id: Optional[str] = payload.get("sub")
    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    try:
        return int(user_id)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid user ID in token",
            headers={"WWW-Authenticate": "Bearer"},
        )


async def get_optional_user_id(
    credentials: Optional[HTTPAuthorizationCredentials] = Depends(security),
) -> Optional[int]:
    """
    Dependency to optionally get the current user's ID.
    Returns None if no valid token is provided.
    
    Args:
        credentials: HTTP Authorization credentials
        
    Returns:
        Optional[int]: The user's ID or None
    """
    # DEV_MODE: bypass auth for prototype testing. Must be disabled in production.
    if credentials is None:
        if settings.DEV_MODE:
            return 1  # Return default user_id for dev mode
        return None
    
    token = credentials.credentials
    payload = decode_access_token(token)
    
    if payload is None:
        return None
    
    user_id: Optional[str] = payload.get("sub")
    if user_id is None:
        return None
    
    try:
        return int(user_id)
    except ValueError:
        return None


async def get_db_session(db: AsyncSession = Depends(get_db)) -> AsyncSession:
    """
    Dependency alias for get_db to provide a database session.
    
    Args:
        db: Database session from get_db
        
    Returns:
        AsyncSession: Database session
    """
    return db


async def get_current_user(
    token: str = Depends(oauth2_scheme),
    db: AsyncSession = Depends(get_db)
) -> User:
    """
    Dependency to get the current authenticated user from JWT token.
    
    Args:
        token: JWT token from OAuth2 scheme
        db: Database session
        
    Returns:
        User: The current user object
        
    Raises:
        HTTPException: If authentication fails
    """
    if token is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Not authenticated",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    payload = verify_token(token)
    user_id: Optional[str] = payload.get("sub")
    
    if user_id is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid authentication credentials",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    try:
        user_id_int = int(user_id)
    except ValueError:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid user ID in token",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    # Fetch user from database
    result = await db.execute(select(User).where(User.id == user_id_int))
    user = result.scalar_one_or_none()
    
    if user is None:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="User not found",
            headers={"WWW-Authenticate": "Bearer"},
        )
    
    return user


async def get_current_active_user(
    user: User = Depends(get_current_user)
) -> User:
    """
    Dependency to get the current active user.
    
    Args:
        user: User from get_current_user
        
    Returns:
        User: The current active user
        
    Raises:
        HTTPException: If user is suspended
    """
    if user.status != "active":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="User account is suspended"
        )
    return user


async def get_current_enterprise_user(
    user: User = Depends(get_current_active_user)
) -> User:
    """
    Dependency to get the current user with enterprise role.
    
    Args:
        user: User from get_current_active_user
        
    Returns:
        User: The current enterprise user
        
    Raises:
        HTTPException: If user is not an enterprise user
    """
    if user.role != "enterprise":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Enterprise role required"
        )
    return user


async def get_current_learner_user(
    user: User = Depends(get_current_active_user)
) -> User:
    """
    Dependency to get the current user with learner role.
    
    Args:
        user: User from get_current_active_user
        
    Returns:
        User: The current learner user
        
    Raises:
        HTTPException: If user is not a learner
    """
    if user.role != "learner":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Learner role required"
        )
    return user


# OAuth2 scheme for optional authentication (returns None if no token)
oauth2_scheme_optional = OAuth2PasswordBearer(tokenUrl="/api/v1/auth/phone-login", auto_error=False)


async def get_optional_user(
    token: Optional[str] = Depends(oauth2_scheme_optional),
    db: AsyncSession = Depends(get_db)
) -> Optional[User]:
    """
    Get current user if authenticated, None otherwise.
    
    Args:
        token: JWT token from OAuth2 scheme (optional)
        db: Database session
        
    Returns:
        Optional[User]: The current user object or None
    """
    if token is None:
        return None
    
    payload = verify_token(token)
    if payload is None:
        return None
    
    user_id: Optional[str] = payload.get("sub")
    if user_id is None:
        return None
    
    try:
        user_id_int = int(user_id)
    except ValueError:
        return None
    
    # Fetch user from database
    result = await db.execute(select(User).where(User.id == user_id_int))
    user = result.scalar_one_or_none()
    
    return user


async def get_current_admin_user(
    user: User = Depends(get_current_active_user)
) -> User:
    """
    Dependency to get the current user with admin role.
    
    Args:
        user: User from get_current_active_user
        
    Returns:
        User: The current admin user
        
    Raises:
        HTTPException: If user is not an admin
    """
    if user.role != "admin":
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="Admin role required"
        )
    return user


# Alias for clarity in route definitions
is_admin = get_current_admin_user
