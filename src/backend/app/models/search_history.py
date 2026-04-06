"""
SearchHistory model for tracking user search queries.
Stores search history for personalization and analytics.
"""
from typing import TYPE_CHECKING, Optional

from sqlalchemy import BigInteger, ForeignKey, Index, Integer, String
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.models.user import User


class SearchHistory(Base, TimestampMixin):
    """
    SearchHistory model for tracking user search queries.
    
    Used for:
    - Search suggestions
    - Personalization
    - Analytics and trending searches
    """
    
    __tablename__ = "search_history"
    
    id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
        comment="Primary key ID"
    )
    user_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey('users.id'),
        nullable=False,
        comment="User who performed search"
    )
    query: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
        comment="Search query text"
    )
    result_count: Mapped[Optional[int]] = mapped_column(
        Integer,
        nullable=True,
        comment="Number of results returned"
    )
    
    # Relationships
    user: Mapped["User"] = relationship("User")
    
    # Table indexes
    __table_args__ = (
        Index('ix_search_history_user_id', 'user_id'),
    )
