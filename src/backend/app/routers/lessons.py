"""
Lesson router for handling lesson progress endpoints.
"""
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_db
from app.core.dependencies import get_current_active_user
from app.core.exceptions import NotFoundException
from app.schemas.common import SuccessResponse
from app.schemas.course import (
    LessonProgressUpdate,
    LessonNoteCreate,
    LessonProgressResponse
)
from app.services.course_service import CourseService
from app.models.user import User

router = APIRouter()


@router.get("/{lesson_id}")
async def get_lesson(
    lesson_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get lesson detail with video URL and user progress.

    Args:
        lesson_id: Lesson ID
        current_user: Authenticated user
        db: Database session

    Returns:
        dict: Lesson detail with progress info

    Raises:
        HTTPException: If lesson not found
    """
    service = CourseService(db)

    try:
        lesson_data = await service.get_lesson_detail(lesson_id, current_user.id)
        return lesson_data
    except NotFoundException as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )


@router.post("/progress", response_model=LessonProgressResponse)
async def update_progress(
    req: LessonProgressUpdate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Update lesson watch progress.

    Args:
        req: Progress update request
        current_user: Authenticated user
        db: Database session

    Returns:
        LessonProgressResponse: Updated progress

    Raises:
        HTTPException: If lesson not found or not enrolled
    """
    service = CourseService(db)

    try:
        progress = await service.update_lesson_progress(
            user_id=current_user.id,
            lesson_id=req.lesson_id,
            watched_seconds=req.watched_seconds,
            completed=req.completed
        )

        return LessonProgressResponse.model_validate(progress)
    except NotFoundException as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )


@router.post("/notes", response_model=SuccessResponse)
async def add_note(
    req: LessonNoteCreate,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Add timestamped note to a lesson.

    Args:
        req: Note creation request
        current_user: Authenticated user
        db: Database session

    Returns:
        SuccessResponse: Success message with notes

    Raises:
        HTTPException: If lesson not found
    """
    service = CourseService(db)

    try:
        result = await service.add_lesson_note(
            user_id=current_user.id,
            lesson_id=req.lesson_id,
            timestamp_seconds=req.timestamp_seconds,
            text=req.text
        )

        return SuccessResponse(
            message="Note added successfully",
            data=result
        )
    except NotFoundException as e:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=str(e)
        )


@router.get("/{lesson_id}/progress")
async def get_lesson_progress(
    lesson_id: int,
    current_user: User = Depends(get_current_active_user),
    db: AsyncSession = Depends(get_db)
):
    """
    Get user's progress for a specific lesson.

    Args:
        lesson_id: Lesson ID
        current_user: Authenticated user
        db: Database session

    Returns:
        dict: Lesson progress info

    Raises:
        HTTPException: If lesson not found
    """
    from sqlalchemy import select
    from app.models.enrollment import LessonProgress
    from app.models.course import Lesson

    # Check lesson exists
    result = await db.execute(select(Lesson).where(Lesson.id == lesson_id))
    lesson = result.scalar_one_or_none()

    if not lesson:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Lesson with id {lesson_id} not found"
        )

    # Get progress
    result = await db.execute(
        select(LessonProgress).where(
            LessonProgress.user_id == current_user.id,
            LessonProgress.lesson_id == lesson_id
        )
    )
    progress = result.scalar_one_or_none()

    if not progress:
        return {
            "lesson_id": lesson_id,
            "watched_seconds": 0,
            "completed": False,
            "notes": []
        }

    return {
        "lesson_id": lesson_id,
        "watched_seconds": progress.watched_seconds,
        "completed": progress.completed,
        "notes": progress.notes or []
    }
