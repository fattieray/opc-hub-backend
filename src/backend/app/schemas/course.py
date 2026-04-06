"""
Course schemas for request/response models.
"""
from datetime import datetime
from decimal import Decimal
from typing import Optional
from pydantic import BaseModel, ConfigDict


class LessonItem(BaseModel):
    """Lesson item schema for course detail response."""
    id: int
    course_id: int
    module_number: int
    module_title: Optional[str]
    lesson_number: int
    title: str
    duration_seconds: int
    video_url: Optional[str]
    sort_order: int
    is_completed: bool = False
    watched_seconds: int = 0

    model_config = ConfigDict(from_attributes=True)


class CourseListItem(BaseModel):
    """Course list item schema for course listing."""
    id: int
    title: str
    description: Optional[str]
    instructor_id: Optional[int]
    instructor_name: Optional[str]
    price: Decimal
    duration_hours: Optional[Decimal]
    level: str
    category: Optional[str]
    category_tags: Optional[list]
    cover_image_url: Optional[str]
    status: str
    student_count: int
    rating: Decimal
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)


class CourseDetail(CourseListItem):
    """Course detail schema with lessons and enrollment info."""
    lessons: list[LessonItem] = []
    is_enrolled: bool = False
    enrollment_progress: Optional[float] = None


class CourseFilter(BaseModel):
    """Filter parameters for course listing."""
    category: Optional[str] = None
    level: Optional[str] = None
    min_price: Optional[float] = None
    max_price: Optional[float] = None
    search: Optional[str] = None
    sort_by: Optional[str] = "newest"  # newest, popular, rating, price_asc, price_desc
    page: int = 1
    page_size: int = 20


class EnrollmentResponse(BaseModel):
    """Enrollment response schema."""
    id: int
    user_id: int
    course_id: int
    progress_percent: Decimal
    enrolled_at: datetime
    completed_at: Optional[datetime]
    last_accessed_at: Optional[datetime]
    course: CourseListItem

    model_config = ConfigDict(from_attributes=True)


class EnrollRequest(BaseModel):
    """Request to enroll in a course."""
    course_id: int


class LessonProgressUpdate(BaseModel):
    """Request to update lesson progress."""
    lesson_id: int
    watched_seconds: int
    completed: bool = False


class LessonNoteCreate(BaseModel):
    """Request to add a timestamped note to a lesson."""
    lesson_id: int
    timestamp_seconds: int
    text: str


class LessonProgressResponse(BaseModel):
    """Lesson progress response schema."""
    lesson_id: int
    watched_seconds: int
    completed: bool
    notes: Optional[list] = None

    model_config = ConfigDict(from_attributes=True)


class LearningStatsResponse(BaseModel):
    """Learning statistics response schema."""
    total_courses_enrolled: int
    courses_completed: int
    total_hours_learned: float
    certificates_earned: int
    current_streak_days: int = 0
