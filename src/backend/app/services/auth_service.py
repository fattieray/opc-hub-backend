"""
Authentication service for handling user authentication logic.
"""
import hashlib
import logging
from datetime import datetime
from typing import Tuple
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select

from app.models.user import User
from app.models.user_profile import UserProfile
from app.core.security import hash_password, verify_password
from app.core.exceptions import UnauthorizedException, ConflictException

logger = logging.getLogger(__name__)


class AuthService:
    """Service for handling authentication operations."""
    
    async def wechat_login(
        self,
        code: str,
        db: AsyncSession
    ) -> Tuple[User, bool]:
        """
        Exchange WeChat code for openid and find or create user.
        
        Args:
            code: WeChat mini-program login code
            db: Database session
            
        Returns:
            Tuple[User, bool]: The user object and whether it's a new user
        """
        # MVP: Mock WeChat API call
        # TODO: Replace with actual WeChat API call in production
        openid = await self._mock_wechat_api(code)
        
        # Try to find existing user by openid
        result = await db.execute(
            select(User).where(User.wechat_openid == openid)
        )
        user = result.scalar_one_or_none()
        
        if user:
            # Update last login
            user.last_login_at = datetime.utcnow()
            await db.commit()
            return user, False
        
        # Create new user
        user = User(
            wechat_openid=openid,
            role="learner",  # Default role
            status="active"
        )
        db.add(user)
        await db.flush()  # Get the user ID
        
        # Create user profile
        profile = UserProfile(
            user_id=user.id,
            experience_level="beginner"
        )
        db.add(profile)
        await db.commit()
        
        logger.info(f"Created new user via WeChat login: user_id={user.id}")
        return user, True
    
    async def phone_login(
        self,
        phone: str,
        password: str,
        db: AsyncSession
    ) -> User:
        """
        Authenticate user by phone and password.
        
        Args:
            phone: User's phone number
            password: User's password
            db: Database session
            
        Returns:
            User: The authenticated user
            
        Raises:
            UnauthorizedException: If credentials are invalid
        """
        result = await db.execute(
            select(User).where(User.phone == phone)
        )
        user = result.scalar_one_or_none()
        
        if not user:
            raise UnauthorizedException("Invalid phone number or password")
        
        if not user.password_hash:
            raise UnauthorizedException("Password not set for this account")
        
        if not verify_password(password, user.password_hash):
            raise UnauthorizedException("Invalid phone number or password")
        
        # Update last login
        user.last_login_at = datetime.utcnow()
        await db.commit()
        
        return user
    
    async def register(
        self,
        phone: str,
        password: str,
        db: AsyncSession,
        name: str = None
    ) -> User:
        """
        Register a new user with phone and password.
        
        Args:
            phone: User's phone number
            password: User's password
            db: Database session
            name: Optional display name
            
        Returns:
            User: The newly created user
            
        Raises:
            ConflictException: If phone number already exists
        """
        # Check if phone already exists
        result = await db.execute(
            select(User).where(User.phone == phone)
        )
        existing_user = result.scalar_one_or_none()
        
        if existing_user:
            raise ConflictException("Phone number already registered")
        
        # Create new user
        user = User(
            phone=phone,
            password_hash=hash_password(password),
            name=name,
            role="learner",
            status="active"
        )
        db.add(user)
        await db.flush()  # Get the user ID
        
        # Create user profile
        profile = UserProfile(
            user_id=user.id,
            experience_level="beginner"
        )
        db.add(profile)
        await db.commit()
        
        logger.info(f"Created new user via registration: user_id={user.id}, phone={phone}")
        return user
    
    async def _mock_wechat_api(self, code: str) -> str:
        """
        MVP mock: Generate deterministic openid from code.
        
        TODO: Replace with actual WeChat API call in production.
        
        Args:
            code: WeChat login code
            
        Returns:
            str: Mock openid
        """
        # Generate a deterministic openid based on the code
        # This ensures the same code always returns the same openid
        hash_obj = hashlib.sha256(f"mock_wechat_{code}".encode())
        openid = f"mock_{hash_obj.hexdigest()[:28]}"
        return openid


# Service instance
auth_service = AuthService()
