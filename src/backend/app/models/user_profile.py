"""
UserProfile model for extended user information.
Stores skills, experience, ratings, and career assessment results.
"""
from decimal import Decimal
from typing import TYPE_CHECKING, Any, Optional

from sqlalchemy import (
    BigInteger, Boolean, Enum, ForeignKey, Index, JSON, Numeric, String, Text
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.models.user import User


class UserProfile(Base, TimestampMixin):
    """
    Extended user profile with skills, ratings, and career data.
    
    Linked one-to-one with User model. Contains:
    - Skills and experience level
    - Platform ratings and order statistics
    - Career assessment results
    - Recommended learning paths
    """
    
    __tablename__ = "user_profiles"
    
    id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
        comment="Primary key ID"
    )
    user_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey('users.id'),
        unique=True,
        nullable=False,
        comment="Reference to user"
    )
    bio: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
        comment="User biography/description"
    )
    skills: Mapped[Optional[dict[str, Any]]] = mapped_column(
        JSON,
        nullable=True,
        comment='Skills with proficiency scores, e.g., {"SEO": 85, "Content": 80}'
    )
    experience_level: Mapped[str] = mapped_column(
        Enum('beginner', 'intermediate', 'advanced', 'expert', name='exp_level'),
        default='beginner',
        comment="Overall experience level"
    )
    verified: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        comment="Whether user is verified"
    )
    rating: Mapped[Decimal] = mapped_column(
        Numeric(3, 2),
        default=Decimal('0.00'),
        comment="Average rating (0-5)"
    )
    total_orders: Mapped[int] = mapped_column(
        default=0,
        comment="Total orders participated in"
    )
    completed_orders: Mapped[int] = mapped_column(
        default=0,
        comment="Successfully completed orders"
    )
    location: Mapped[Optional[str]] = mapped_column(
        String(100),
        nullable=True,
        comment="User location/city"
    )
    hourly_rate: Mapped[Optional[Decimal]] = mapped_column(
        Numeric(10, 2),
        nullable=True,
        comment="Hourly rate for services"
    )
    assessment_results: Mapped[Optional[dict[str, Any]]] = mapped_column(
        JSON,
        nullable=True,
        comment="Career Agent assessment output"
    )
    recommended_path: Mapped[Optional[dict[str, Any]]] = mapped_column(
        JSON,
        nullable=True,
        comment="Recommended learning path"
    )
    
    # Relationships
    user: Mapped["User"] = relationship(
        "User",
        back_populates="profile"
    )
    
    # Table indexes
    __table_args__ = (
        Index('ix_user_profiles_user_id', 'user_id'),
        Index('ix_user_profiles_experience_level', 'experience_level'),
    )
