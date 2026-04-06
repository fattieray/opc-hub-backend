"""
User model for the OPC Hub platform.
Handles user accounts, authentication, and basic profile information.
"""
from datetime import datetime
from typing import TYPE_CHECKING, Optional

from sqlalchemy import BigInteger, DateTime, Enum, Index, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.models.user_profile import UserProfile


class User(Base, TimestampMixin):
    """
    User model representing platform users (learners and enterprises).
    
    Supports multiple authentication methods:
    - WeChat mini-program (wechat_openid)
    - Phone number with password
    """
    
    __tablename__ = "users"
    
    id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
        comment="Primary key ID"
    )
    role: Mapped[str] = mapped_column(
        Enum('learner', 'enterprise', name='user_role'),
        nullable=False,
        default='learner',
        comment="User role: learner or enterprise"
    )
    name: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True,
        comment="User display name"
    )
    avatar_url: Mapped[Optional[str]] = mapped_column(
        String(500),
        nullable=True,
        comment="Avatar image URL"
    )
    phone: Mapped[Optional[str]] = mapped_column(
        String(20),
        nullable=True,
        unique=True,
        comment="Phone number for login"
    )
    wechat_openid: Mapped[Optional[str]] = mapped_column(
        String(128),
        nullable=True,
        unique=True,
        comment="WeChat OpenID for mini-program auth"
    )
    password_hash: Mapped[Optional[str]] = mapped_column(
        String(256),
        nullable=True,
        comment="Hashed password for phone login"
    )
    status: Mapped[str] = mapped_column(
        Enum('active', 'suspended', name='user_status'),
        default='active',
        comment="Account status"
    )
    last_login_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        comment="Last login timestamp"
    )
    
    # Relationships
    profile: Mapped["UserProfile"] = relationship(
        "UserProfile",
        back_populates="user",
        uselist=False
    )
    
    # Table indexes
    __table_args__ = (
        Index('ix_users_wechat_openid', 'wechat_openid'),
        Index('ix_users_phone', 'phone'),
        Index('ix_users_status', 'status'),
    )
