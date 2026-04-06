"""
Enrollment router for handling course enrollment endpoints.
"""
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_active_user
from app.core.exceptions import NotFoundException, ConflictException
from app.schemas.course import (
    EnrollmentResponse,
    EnrollRequest,
    LearningStatsResponse
)
from app.services.course_service import CourseService
from app.models.user import User

router = APIRouter()


@router.post("", response_model=EnrollmentResponse)
async def enroll_in_course(
    req: EnrollRequest,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Enroll current user in a course.

    Args:
        req: Enrollment request with course_id
        current_user: Authenticated user
        db: Database session

    Returns:
        EnrollmentResponse: Enrollment details

    Raises:
        HTTPException: If course not found or already enrolled
    """
    service = CourseService(db)

    try:
        enrollment = await service.enroll(current_user.id, req.course_id)

        # Load course relationship for response
        await db.refresh(enrollment, ['course'])

        return EnrollmentResponse.model_validate(enrollment)
    except NotFoundException as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )
    except ConflictException as e:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=str(e)
        )


@router.get("/me")
async def get_my_enrollments(
    status: Optional[str] = None,  # in_progress, completed, all
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get current user's enrollments.

    Args:
        status: Filter by status ('in_progress', 'completed', 'all')
        current_user: Authenticated user
        db: Database session

    Returns:
        dict: List of user's enrollments
    """
    service = CourseService(db)
    enrollments = await service.get_user_enrollments(current_user.id, status)

    # Build response with course data
    enrollment_list = []
    for enrollment in enrollments:
        enrollment_data = {
            "id": enrollment.id,
            "user_id": enrollment.user_id,
            "course_id": enrollment.course_id,
            "progress_percent": enrollment.progress_percent,
            "enrolled_at": enrollment.enrolled_at,
            "completed_at": enrollment.completed_at,
            "last_accessed_at": enrollment.last_accessed_at,
            "course": {
                "id": enrollment.course.id,
                "title": enrollment.course.title,
                "description": enrollment.course.description,
                "instructor_id": enrollment.course.instructor_id,
                "instructor_name": None,  # Would need to load instructor relationship
                "price": enrollment.course.price,
                "duration_hours": enrollment.course.duration_hours,
                "level": enrollment.course.level,
                "category": enrollment.course.category,
                "category_tags": enrollment.course.category_tags,
                "cover_image_url": enrollment.course.cover_image_url,
                "status": enrollment.course.status,
                "student_count": enrollment.course.student_count,
                "rating": enrollment.course.rating,
                "created_at": enrollment.course.created_at,
            }
        }
        enrollment_list.append(enrollment_data)

    return {
        "enrollments": enrollment_list,
        "total": len(enrollment_list)
    }


@router.get("/me/stats", response_model=LearningStatsResponse)
async def get_learning_stats(
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get learning statistics for current user.

    Args:
        current_user: Authenticated user
        db: Database session

    Returns:
        LearningStatsResponse: User's learning statistics
    """
    service = CourseService(db)
    stats = await service.get_learning_stats(current_user.id)

    return LearningStatsResponse(**stats)
