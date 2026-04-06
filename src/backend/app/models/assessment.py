"""
Assessment model for career assessment sessions.
Tracks multi-stage career assessments and results.
"""
from datetime import datetime
from typing import TYPE_CHECKING, Any, Optional

from sqlalchemy import (
    BigInteger, DateTime, Enum, ForeignKey, Index, Integer, JSON, String, Text
)
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.models.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.models.user import User


class Assessment(Base, TimestampMixin):
    """
    Assessment model for career assessment sessions.
    
    Manages multi-stage (1-5) career assessments conducted by the Career Agent.
    Stores conversation history, extracted answers, and generated recommendations.
    """
    
    __tablename__ = "assessments"
    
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
        comment="User being assessed"
    )
    session_id: Mapped[str] = mapped_column(
        String(64),
        nullable=False,
        comment="Session identifier for conversation"
    )
    status: Mapped[str] = mapped_column(
        Enum('in_progress', 'completed', 'abandoned', name='assessment_status'),
        default='in_progress',
        comment="Assessment status"
    )
    current_stage: Mapped[int] = mapped_column(
        Integer,
        default=1,
        comment="Current stage (1-5)"
    )
    results: Mapped[Optional[dict[str, Any]]] = mapped_column(
        JSON,
        nullable=True,
        comment="Assessment results: skill_radar, positioning, match_score"
    )
    recommended_path: Mapped[Optional[dict[str, Any]]] = mapped_column(
        JSON,
        nullable=True,
        comment="Recommended learning path"
    )
    conversation_history: Mapped[Optional[list[dict[str, Any]]]] = mapped_column(
        JSON,
        nullable=True,
        comment="Full chat log with agent"
    )
    extracted_answers: Mapped[Optional[dict[str, Any]]] = mapped_column(
        JSON,
        nullable=True,
        comment="Structured answers per stage"
    )
    started_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        comment="Assessment start timestamp"
    )
    completed_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        comment="Assessment completion timestamp"
    )
    
    # Relationships
    user: Mapped["User"] = relationship(
        "User",
        backref="assessments"
    )
    
    # Table indexes
    __table_args__ = (
        Index('ix_assessments_user_id', 'user_id'),
        Index('ix_assessments_session_id', 'session_id'),
        Index('ix_assessments_status', 'status'),
    )
