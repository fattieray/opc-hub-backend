"""
Course and Lesson models for the learning platform.
Manages course content, lessons, and instructor relationships.
"""
from decimal import Decimal
from typing import TYPE_CHECKING, Any, Optional

from sqlalchemy import (
    BigInteger, Enum, ForeignKey, Index, Integer, JSON, Numeric, String, Text
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.models.user import User


class Course(Base, TimestampMixin):
    """
    Course model representing a learning course.
    
    Contains course metadata, pricing, and relationships to lessons
    and the instructor.
    """
    
    __tablename__ = "courses"
    
    id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
        comment="Primary key ID"
    )
    title: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
        comment="Course title"
    )
    description: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
        comment="Course description"
    )
    instructor_id: Mapped[Optional[int]] = mapped_column(
        BigInteger,
        ForeignKey('users.id'),
        nullable=True,
        comment="Course instructor"
    )
    price: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        default=Decimal('0.00'),
        comment="Course price"
    )
    duration_hours: Mapped[Optional[Decimal]] = mapped_column(
        Numeric(5, 1),
        nullable=True,
        comment="Total duration in hours"
    )
    level: Mapped[str] = mapped_column(
        Enum('beginner', 'intermediate', 'advanced', name='course_level'),
        default='beginner',
        comment="Difficulty level"
    )
    category: Mapped[Optional[str]] = mapped_column(
        String(50),
        nullable=True,
        comment="Primary category"
    )
    category_tags: Mapped[Optional[list[str]]] = mapped_column(
        JSON,
        nullable=True,
        comment='Tags like ["SEO", "Content Marketing"]'
    )
    cover_image_url: Mapped[Optional[str]] = mapped_column(
        String(500),
        nullable=True,
        comment="Cover image URL"
    )
    status: Mapped[str] = mapped_column(
        Enum('draft', 'published', 'archived', name='course_status'),
        default='draft',
        comment="Course publication status"
    )
    student_count: Mapped[int] = mapped_column(
        Integer,
        default=0,
        comment="Number of enrolled students"
    )
    rating: Mapped[Decimal] = mapped_column(
        Numeric(3, 2),
        default=Decimal('0.00'),
        comment="Average rating (0-5)"
    )
    
    # Relationships
    instructor: Mapped["User"] = relationship(
        "User",
        backref="taught_courses"
    )
    lessons: Mapped[list["Lesson"]] = relationship(
        "Lesson",
        back_populates="course",
        order_by="Lesson.sort_order"
    )
    
    # Table indexes
    __table_args__ = (
        Index('ix_courses_category', 'category'),
        Index('ix_courses_status', 'status'),
        Index('ix_courses_instructor_id', 'instructor_id'),
    )


class Lesson(Base, TimestampMixin):
    """
    Lesson model representing a single lesson within a course.
    
    Lessons are organized by module and have a sort order within the course.
    """
    
    __tablename__ = "lessons"
    
    id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
        comment="Primary key ID"
    )
    course_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey('courses.id'),
        nullable=False,
        comment="Parent course"
    )
    module_number: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        comment="Module number within course"
    )
    module_title: Mapped[Optional[str]] = mapped_column(
        String(200),
        nullable=True,
        comment="Module title"
    )
    lesson_number: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        comment="Lesson number within module"
    )
    title: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
        comment="Lesson title"
    )
    duration_seconds: Mapped[int] = mapped_column(
        Integer,
        default=0,
        comment="Video duration in seconds"
    )
    video_url: Mapped[Optional[str]] = mapped_column(
        String(500),
        nullable=True,
        comment="Video content URL"
    )
    sort_order: Mapped[int] = mapped_column(
        Integer,
        default=0,
        comment="Sort order for display"
    )
    
    # Relationships
    course: Mapped["Course"] = relationship(
        "Course",
        back_populates="lessons"
    )
