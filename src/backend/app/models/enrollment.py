"""
Enrollment and LessonProgress models for tracking user learning progress.
Manages course enrollments and individual lesson completion status.
"""
from datetime import datetime
from decimal import Decimal
from typing import TYPE_CHECKING, Any, Optional

from sqlalchemy import (
    BigInteger, Boolean, DateTime, ForeignKey, Index, Integer, JSON, Numeric, String, UniqueConstraint
)
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.models.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.course import Course, Lesson


class Enrollment(Base, TimestampMixin):
    """
    Enrollment model tracking user enrollment in courses.
    
    Tracks overall progress, completion status, and certificate generation.
    """
    
    __tablename__ = "enrollments"
    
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
        comment="Enrolled user"
    )
    course_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey('courses.id'),
        nullable=False,
        comment="Enrolled course"
    )
    progress_percent: Mapped[Decimal] = mapped_column(
        Numeric(5, 2),
        default=Decimal('0.00'),
        comment="Completion percentage (0-100)"
    )
    enrolled_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        comment="Enrollment timestamp"
    )
    completed_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        comment="Course completion timestamp"
    )
    certificate_url: Mapped[Optional[str]] = mapped_column(
        String(500),  # type: ignore
        nullable=True,
        comment="Certificate download URL"
    )
    last_accessed_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        comment="Last access timestamp"
    )
    
    # Relationships
    user: Mapped["User"] = relationship(
        "User",
        backref="enrollments"
    )
    course: Mapped["Course"] = relationship(
        "Course",
        backref="enrollments"
    )
    
    # Table constraints and indexes
    __table_args__ = (
        UniqueConstraint('user_id', 'course_id', name='uq_user_course'),
        Index('ix_enrollments_user_id', 'user_id'),
        Index('ix_enrollments_course_id', 'course_id'),
    )



class LessonProgress(Base, TimestampMixin):
    """
    LessonProgress model tracking user progress on individual lessons.
    
    Stores watch time, completion status, and user notes.
    """
    
    __tablename__ = "lesson_progress"
    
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
        comment="User"
    )
    lesson_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey('lessons.id'),
        nullable=False,
        comment="Lesson"
    )
    watched_seconds: Mapped[int] = mapped_column(
        Integer,
        default=0,
        comment="Seconds of video watched"
    )
    completed: Mapped[bool] = mapped_column(
        Boolean,
        default=False,
        comment="Whether lesson is completed"
    )
    notes: Mapped[Optional[list[dict[str, Any]]]] = mapped_column(
        JSON,
        nullable=True,
        comment='User notes with timestamps, e.g., [{"timestamp": 120, "text": "..."}]'
    )
    last_accessed_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        comment="Last access timestamp"
    )
    
    # Relationships
    user: Mapped["User"] = relationship("User")
    lesson: Mapped["Lesson"] = relationship("Lesson")
    
    # Table constraints and indexes
    __table_args__ = (
        UniqueConstraint('user_id', 'lesson_id', name='uq_user_lesson'),
    )
