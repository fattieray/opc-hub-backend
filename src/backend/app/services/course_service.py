"""
Course service for handling course-related business logic.
"""
import logging
from datetime import datetime
from decimal import Decimal
from typing import Optional

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, or_, desc, asc
from sqlalchemy.orm import selectinload

from app.models.course import Course, Lesson
from app.models.enrollment import Enrollment, LessonProgress
from app.models.user import User
from app.schemas.course import CourseFilter
from app.core.exceptions import NotFoundException, ConflictException

logger = logging.getLogger(__name__)


class CourseService:
    """Service for handling course operations."""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def list_courses(self, filters: CourseFilter) -> tuple[list[Course], int]:
        """
        List courses with filtering, sorting, and pagination.

        Args:
            filters: CourseFilter with filter and pagination params

        Returns:
            tuple: (list of courses, total count)
        """
        # Build base query
        query = select(Course).where(Course.status == "published")

        # Apply filters
        if filters.category:
            query = query.where(Course.category == filters.category)

        if filters.level:
            query = query.where(Course.level == filters.level)

        if filters.min_price is not None:
            query = query.where(Course.price >= filters.min_price)

        if filters.max_price is not None:
            query = query.where(Course.price <= filters.max_price)

        if filters.search:
            search_term = f"%{filters.search}%"
            query = query.where(
                or_(
                    Course.title.ilike(search_term),
                    Course.description.ilike(search_term)
                )
            )

        # Get total count before pagination
        count_query = select(func.count()).select_from(query.subquery())
        total_result = await self.db.execute(count_query)
        total = total_result.scalar()

        # Apply sorting
        sort_mapping = {
            "newest": desc(Course.created_at),
            "popular": desc(Course.student_count),
            "rating": desc(Course.rating),
            "price_asc": asc(Course.price),
            "price_desc": desc(Course.price),
        }
        sort_by = sort_mapping.get(filters.sort_by, desc(Course.created_at))
        query = query.order_by(sort_by)

        # Apply pagination
        offset = (filters.page - 1) * filters.page_size
        query = query.offset(offset).limit(filters.page_size)

        # Execute query
        result = await self.db.execute(query)
        courses = result.scalars().all()

        return list(courses), total

    async def get_course_detail(self, course_id: int, user_id: int = None) -> dict:
        """
        Get course with lessons, enrollment status for user.

        Args:
            course_id: Course ID
            user_id: Optional user ID to check enrollment

        Returns:
            dict: Course detail with lessons and enrollment info

        Raises:
            NotFoundException: If course not found
        """
        # Fetch course with lessons
        result = await self.db.execute(
            select(Course)
            .where(Course.id == course_id)
            .options(selectinload(Course.lessons))
            .options(selectinload(Course.instructor))
        )
        course = result.scalar_one_or_none()

        if not course:
            raise NotFoundException(f"Course with id {course_id} not found")

        # Build response
        course_data = {
            "id": course.id,
            "title": course.title,
            "description": course.description,
            "instructor_id": course.instructor_id,
            "instructor_name": course.instructor.name if course.instructor else None,
            "price": course.price,
            "duration_hours": course.duration_hours,
            "level": course.level,
            "category": course.category,
            "category_tags": course.category_tags,
            "cover_image_url": course.cover_image_url,
            "status": course.status,
            "student_count": course.student_count,
            "rating": course.rating,
            "created_at": course.created_at,
            "lessons": [],
            "is_enrolled": False,
            "enrollment_progress": None,
        }

        # Add lessons
        for lesson in course.lessons:
            lesson_data = {
                "id": lesson.id,
                "course_id": lesson.course_id,
                "module_number": lesson.module_number,
                "module_title": lesson.module_title,
                "lesson_number": lesson.lesson_number,
                "title": lesson.title,
                "duration_seconds": lesson.duration_seconds,
                "video_url": lesson.video_url,
                "sort_order": lesson.sort_order,
                "is_completed": False,
                "watched_seconds": 0,
            }
            course_data["lessons"].append(lesson_data)

        # Sort lessons by sort_order
        course_data["lessons"].sort(key=lambda x: x["sort_order"])

        # Check enrollment if user_id provided
        if user_id:
            enrollment_result = await self.db.execute(
                select(Enrollment).where(
                    and_(Enrollment.user_id == user_id, Enrollment.course_id == course_id)
                )
            )
            enrollment = enrollment_result.scalar_one_or_none()

            if enrollment:
                course_data["is_enrolled"] = True
                course_data["enrollment_progress"] = float(enrollment.progress_percent)

                # Get lesson progress for enrolled user
                lesson_ids = [l["id"] for l in course_data["lessons"]]
                progress_result = await self.db.execute(
                    select(LessonProgress).where(
                        and_(
                            LessonProgress.user_id == user_id,
                            LessonProgress.lesson_id.in_(lesson_ids)
                        )
                    )
                )
                progress_map = {p.lesson_id: p for p in progress_result.scalars().all()}

                # Update lesson completion status
                for lesson_data in course_data["lessons"]:
                    if lesson_data["id"] in progress_map:
                        progress = progress_map[lesson_data["id"]]
                        lesson_data["is_completed"] = progress.completed
                        lesson_data["watched_seconds"] = progress.watched_seconds

        return course_data

    async def enroll(self, user_id: int, course_id: int) -> Enrollment:
        """
        Enroll user in course. Check for existing enrollment.

        Args:
            user_id: User ID
            course_id: Course ID

        Returns:
            Enrollment: Created or existing enrollment

        Raises:
            NotFoundException: If course not found
            ConflictException: If already enrolled
        """
        # Check if course exists and is published
        result = await self.db.execute(
            select(Course).where(
                and_(Course.id == course_id, Course.status == "published")
            )
        )
        course = result.scalar_one_or_none()

        if not course:
            raise NotFoundException(f"Course with id {course_id} not found or not published")

        # Check if already enrolled
        result = await self.db.execute(
            select(Enrollment).where(
                and_(Enrollment.user_id == user_id, Enrollment.course_id == course_id)
            )
        )
        existing = result.scalar_one_or_none()

        if existing:
            raise ConflictException("Already enrolled in this course")

        # Create enrollment
        enrollment = Enrollment(
            user_id=user_id,
            course_id=course_id,
            progress_percent=Decimal("0.00"),
            enrolled_at=datetime.utcnow(),
            last_accessed_at=datetime.utcnow(),
        )
        self.db.add(enrollment)

        # Increment course student count
        course.student_count += 1

        await self.db.commit()
        await self.db.refresh(enrollment)

        logger.info(f"User {user_id} enrolled in course {course_id}")
        return enrollment

    async def get_user_enrollments(
        self, user_id: int, status: str = None
    ) -> list[Enrollment]:
        """
        Get user's enrolled courses with progress.

        Args:
            user_id: User ID
            status: Filter by status ('in_progress', 'completed', 'all')

        Returns:
            list: List of enrollments with course data
        """
        query = (
            select(Enrollment)
            .where(Enrollment.user_id == user_id)
            .options(selectinload(Enrollment.course))
            .order_by(desc(Enrollment.last_accessed_at))
        )

        if status == "in_progress":
            query = query.where(Enrollment.completed_at.is_(None))
        elif status == "completed":
            query = query.where(Enrollment.completed_at.is_not(None))

        result = await self.db.execute(query)
        return list(result.scalars().all())

    async def update_lesson_progress(
        self, user_id: int, lesson_id: int, watched_seconds: int, completed: bool
    ) -> LessonProgress:
        """
        Update lesson progress and recalculate course progress.

        Args:
            user_id: User ID
            lesson_id: Lesson ID
            watched_seconds: Seconds watched
            completed: Whether lesson is completed

        Returns:
            LessonProgress: Updated lesson progress

        Raises:
            NotFoundException: If lesson not found or not enrolled
        """
        # Get lesson and course
        result = await self.db.execute(
            select(Lesson).where(Lesson.id == lesson_id)
        )
        lesson = result.scalar_one_or_none()

        if not lesson:
            raise NotFoundException(f"Lesson with id {lesson_id} not found")

        # Check enrollment
        result = await self.db.execute(
            select(Enrollment).where(
                and_(Enrollment.user_id == user_id, Enrollment.course_id == lesson.course_id)
            )
        )
        enrollment = result.scalar_one_or_none()

        if not enrollment:
            raise NotFoundException("Not enrolled in this course")

        # Get or create lesson progress
        result = await self.db.execute(
            select(LessonProgress).where(
                and_(LessonProgress.user_id == user_id, LessonProgress.lesson_id == lesson_id)
            )
        )
        progress = result.scalar_one_or_none()

        if not progress:
            progress = LessonProgress(
                user_id=user_id,
                lesson_id=lesson_id,
                watched_seconds=watched_seconds,
                completed=completed,
                last_accessed_at=datetime.utcnow(),
            )
            self.db.add(progress)
        else:
            progress.watched_seconds = max(progress.watched_seconds, watched_seconds)
            progress.completed = completed or progress.completed
            progress.last_accessed_at = datetime.utcnow()

        # Update enrollment last accessed
        enrollment.last_accessed_at = datetime.utcnow()

        await self.db.commit()

        # Recalculate course progress if lesson is completed
        if completed:
            await self._recalculate_progress(user_id, lesson.course_id)

        await self.db.refresh(progress)
        return progress

    async def add_lesson_note(
        self, user_id: int, lesson_id: int, timestamp_seconds: int, text: str
    ) -> dict:
        """
        Add a timestamped note to a lesson.

        Args:
            user_id: User ID
            lesson_id: Lesson ID
            timestamp_seconds: Timestamp in video (seconds)
            text: Note text

        Returns:
            dict: Updated notes list

        Raises:
            NotFoundException: If lesson not found
        """
        # Check lesson exists
        result = await self.db.execute(
            select(Lesson).where(Lesson.id == lesson_id)
        )
        lesson = result.scalar_one_or_none()

        if not lesson:
            raise NotFoundException(f"Lesson with id {lesson_id} not found")

        # Get or create lesson progress
        result = await self.db.execute(
            select(LessonProgress).where(
                and_(LessonProgress.user_id == user_id, LessonProgress.lesson_id == lesson_id)
            )
        )
        progress = result.scalar_one_or_none()

        if not progress:
            progress = LessonProgress(
                user_id=user_id,
                lesson_id=lesson_id,
                watched_seconds=0,
                completed=False,
                notes=[],
                last_accessed_at=datetime.utcnow(),
            )
            self.db.add(progress)

        # Initialize notes if None
        if progress.notes is None:
            progress.notes = []

        # Add new note
        note = {
            "timestamp": timestamp_seconds,
            "text": text,
            "created_at": datetime.utcnow().isoformat(),
        }
        progress.notes.append(note)

        await self.db.commit()
        await self.db.refresh(progress)

        return {"notes": progress.notes}

    async def get_lesson_detail(self, lesson_id: int, user_id: int = None) -> dict:
        """
        Get lesson with video URL and user progress.

        Args:
            lesson_id: Lesson ID
            user_id: Optional user ID to get progress

        Returns:
            dict: Lesson detail with progress

        Raises:
            NotFoundException: If lesson not found
        """
        result = await self.db.execute(
            select(Lesson).where(Lesson.id == lesson_id)
        )
        lesson = result.scalar_one_or_none()

        if not lesson:
            raise NotFoundException(f"Lesson with id {lesson_id} not found")

        lesson_data = {
            "id": lesson.id,
            "course_id": lesson.course_id,
            "module_number": lesson.module_number,
            "module_title": lesson.module_title,
            "lesson_number": lesson.lesson_number,
            "title": lesson.title,
            "duration_seconds": lesson.duration_seconds,
            "video_url": lesson.video_url,
            "sort_order": lesson.sort_order,
            "progress": None,
        }

        if user_id:
            result = await self.db.execute(
                select(LessonProgress).where(
                    and_(LessonProgress.user_id == user_id, LessonProgress.lesson_id == lesson_id)
                )
            )
            progress = result.scalar_one_or_none()

            if progress:
                lesson_data["progress"] = {
                    "watched_seconds": progress.watched_seconds,
                    "completed": progress.completed,
                    "notes": progress.notes,
                }

        return lesson_data

    async def get_learning_stats(self, user_id: int) -> dict:
        """
        Get learning statistics for user dashboard.

        Args:
            user_id: User ID

        Returns:
            dict: Learning statistics
        """
        # Count total enrollments
        result = await self.db.execute(
            select(func.count()).where(Enrollment.user_id == user_id)
        )
        total_courses_enrolled = result.scalar() or 0

        # Count completed courses
        result = await self.db.execute(
            select(func.count()).where(
                and_(
                    Enrollment.user_id == user_id,
                    Enrollment.completed_at.is_not(None)
                )
            )
        )
        courses_completed = result.scalar() or 0

        # Calculate total hours from watched_seconds
        result = await self.db.execute(
            select(func.sum(LessonProgress.watched_seconds)).where(
                LessonProgress.user_id == user_id
            )
        )
        total_seconds = result.scalar() or 0
        total_hours_learned = round(total_seconds / 3600, 2)

        # Count certificates (completed courses with certificate_url)
        result = await self.db.execute(
            select(func.count()).where(
                and_(
                    Enrollment.user_id == user_id,
                    Enrollment.completed_at.is_not(None),
                    Enrollment.certificate_url.is_not(None)
                )
            )
        )
        certificates_earned = result.scalar() or 0

        return {
            "total_courses_enrolled": total_courses_enrolled,
            "courses_completed": courses_completed,
            "total_hours_learned": total_hours_learned,
            "certificates_earned": certificates_earned,
            "current_streak_days": 0,  # TODO: Implement streak tracking
        }

    async def _recalculate_progress(self, user_id: int, course_id: int):
        """
        Recalculate enrollment progress based on completed lessons.

        Args:
            user_id: User ID
            course_id: Course ID
        """
        # Get total lessons count
        result = await self.db.execute(
            select(func.count()).where(Lesson.course_id == course_id)
        )
        total_lessons = result.scalar() or 0

        if total_lessons == 0:
            return

        # Get completed lessons count
        result = await self.db.execute(
            select(func.count())
            .select_from(LessonProgress)
            .join(Lesson, LessonProgress.lesson_id == Lesson.id)
            .where(
                and_(
                    LessonProgress.user_id == user_id,
                    Lesson.course_id == course_id,
                    LessonProgress.completed == True
                )
            )
        )
        completed_lessons = result.scalar() or 0

        # Calculate progress percentage
        progress_percent = Decimal(str(round((completed_lessons / total_lessons) * 100, 2)))

        # Update enrollment
        result = await self.db.execute(
            select(Enrollment).where(
                and_(Enrollment.user_id == user_id, Enrollment.course_id == course_id)
            )
        )
        enrollment = result.scalar_one_or_none()

        if enrollment:
            enrollment.progress_percent = progress_percent

            # If all lessons complete, mark enrollment as completed
            if completed_lessons >= total_lessons:
                enrollment.completed_at = datetime.utcnow()

            await self.db.commit()


# Service instance
course_service = CourseService
