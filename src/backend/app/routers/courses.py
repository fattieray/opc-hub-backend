"""
Course router for handling course endpoints.
"""
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_optional_user
from app.core.exceptions import NotFoundException
from app.schemas.common import PaginatedResponse
from app.schemas.course import CourseListItem, CourseDetail, CourseFilter
from app.services.course_service import CourseService
from app.models.user import User

router = APIRouter()


@router.get("", response_model=PaginatedResponse)
async def list_courses(
    category: Optional[str] = None,
    level: Optional[str] = None,
    search: Optional[str] = None,
    sort_by: str = "newest",
    page: int = 1,
    page_size: int = 20,
    db: AsyncSession = Depends(get_db)
):
    """
    List courses with filtering and pagination.

    Args:
        category: Filter by category
        level: Filter by difficulty level (beginner, intermediate, advanced)
        search: Search in title and description
        sort_by: Sort order (newest, popular, rating, price_asc, price_desc)
        page: Page number (1-indexed)
        page_size: Items per page
        db: Database session

    Returns:
        PaginatedResponse: List of courses with pagination info
    """
    filters = CourseFilter(
        category=category,
        level=level,
        search=search,
        sort_by=sort_by,
        page=page,
        page_size=page_size
    )

    service = CourseService(db)
    courses, total = await service.list_courses(filters)

    # Convert to response schema
    items = [CourseListItem.model_validate(course) for course in courses]

    total_pages = (total + page_size - 1) // page_size

    return PaginatedResponse(
        items=items,
        total=total,
        page=page,
        page_size=page_size,
        total_pages=total_pages
    )


@router.get("/{course_id}", response_model=CourseDetail)
async def get_course(
    course_id: int,
    db: AsyncSession = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user)
):
    """
    Get course detail with lessons.

    Args:
        course_id: Course ID
        db: Database session
        current_user: Optional authenticated user

    Returns:
        CourseDetail: Course with lessons and enrollment info

    Raises:
        HTTPException: If course not found
    """
    service = CourseService(db)
    user_id = current_user.id if current_user else None

    try:
        course_data = await service.get_course_detail(course_id, user_id)
        return CourseDetail(**course_data)
    except NotFoundException as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )


@router.get("/{course_id}/lessons")
async def get_course_lessons(
    course_id: int,
    db: AsyncSession = Depends(get_db)
):
    """
    Get all lessons for a course.

    Args:
        course_id: Course ID
        db: Database session

    Returns:
        dict: List of lessons for the course

    Raises:
        HTTPException: If course not found
    """
    from sqlalchemy import select
    from app.models.course import Lesson

    # Check course exists
    from app.models.course import Course
    result = await db.execute(select(Course).where(Course.id == course_id))
    course = result.scalar_one_or_none()

    if not course:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Course with id {course_id} not found"
        )

    # Get lessons
    result = await db.execute(
        select(Lesson)
        .where(Lesson.course_id == course_id)
        .order_by(Lesson.sort_order)
    )
    lessons = result.scalars().all()

    return {
        "course_id": course_id,
        "lessons": [
            {
                "id": lesson.id,
                "course_id": lesson.course_id,
                "module_number": lesson.module_number,
                "module_title": lesson.module_title,
                "lesson_number": lesson.lesson_number,
                "title": lesson.title,
                "duration_seconds": lesson.duration_seconds,
                "video_url": lesson.video_url,
                "sort_order": lesson.sort_order,
            }
            for lesson in lessons
        ]
    }
