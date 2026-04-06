"""
Feed service for handling feed and search operations.
"""
import logging
import random
from datetime import datetime, timedelta
from typing import Optional

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, or_, desc, and_
from sqlalchemy.orm import selectinload

from app.models.order import Order
from app.models.course import Course
from app.models.user import User
from app.models.user_profile import UserProfile
from app.models.search_history import SearchHistory
from app.schemas.feed import FeedItem, FeedResponse, SearchResponse

logger = logging.getLogger(__name__)


class FeedService:
    """Service for handling feed and search operations."""

    def __init__(self, db: AsyncSession):
        self.db = db

    async def get_feed(
        self,
        page: int = 1,
        page_size: int = 20,
        category: str = None,
        user_id: int = None
    ) -> FeedResponse:
        """Get mixed content feed for home page.

        Mixing algorithm:
        - Fetch recent open orders (40% of feed)
        - Fetch published courses (40% of feed)
        - Fetch top-rated OPC profiles (20% of feed)
        - Interleave items by type for variety
        - Apply category filter if provided
        - Sort by recency with some randomization for diversity
        """
        # Calculate how many items of each type to fetch
        orders_limit = max(1, int(page_size * 0.5))  # 50% orders
        courses_limit = max(1, int(page_size * 0.4))  # 40% courses
        opcs_limit = max(1, int(page_size * 0.3))     # 30% OPCs (extra for fill)

        # Fetch each type independently
        orders = await self._get_order_feed_items(orders_limit, category)
        courses = await self._get_course_feed_items(courses_limit, category)
        opcs = await self._get_opc_feed_items(opcs_limit)

        # Interleave items
        interleaved = self._interleave_items(orders, courses, opcs)

        # Apply pagination to interleaved results
        total = len(interleaved)
        start_idx = (page - 1) * page_size
        end_idx = start_idx + page_size
        paginated_items = interleaved[start_idx:end_idx]

        has_more = end_idx < total

        return FeedResponse(
            items=paginated_items,
            total=total,
            page=page,
            page_size=page_size,
            has_more=has_more
        )

    async def _get_order_feed_items(
        self,
        limit: int,
        category: str = None
    ) -> list[FeedItem]:
        """Fetch open orders as feed items."""
        query = (
            select(Order, User)
            .join(User, Order.enterprise_id == User.id)
            .where(Order.status == 'open')
            .order_by(desc(Order.posted_at))
            .limit(limit * 2)  # Fetch extra for diversity
        )

        if category:
            query = query.where(
                or_(
                    Order.category == category,
                    Order.subcategory == category
                )
            )

        result = await self.db.execute(query)
        rows = result.all()

        # Add slight randomization
        rows = list(rows)
        random.shuffle(rows)
        rows = rows[:limit]

        items = []
        for order, user in rows:
            metadata = {
                'budget_min': float(order.budget_min) if order.budget_min else None,
                'budget_max': float(order.budget_max) if order.budget_max else None,
                'timeline_days': order.timeline_days,
                'skills': order.skills_required or [],
                'enterprise_name': user.name if user else None,
                'enterprise_avatar': user.avatar_url if user else None,
            }

            item = FeedItem(
                type='order',
                id=order.id,
                title=order.title,
                description=order.description,
                cover_image=None,  # Orders don't have cover images
                tags=order.skills_required or [],
                metadata=metadata,
                created_at=order.created_at
            )
            items.append(item)

        return items

    async def _get_course_feed_items(
        self,
        limit: int,
        category: str = None
    ) -> list[FeedItem]:
        """Fetch published courses as feed items."""
        query = (
            select(Course, User)
            .join(User, Course.instructor_id == User.id, isouter=True)
            .where(Course.status == 'published')
            .order_by(desc(Course.created_at))
            .limit(limit * 2)  # Fetch extra for diversity
        )

        if category:
            query = query.where(
                or_(
                    Course.category == category,
                    Course.category_tags.contains([category])
                )
            )

        result = await self.db.execute(query)
        rows = result.all()

        # Add slight randomization
        rows = list(rows)
        random.shuffle(rows)
        rows = rows[:limit]

        items = []
        for course, user in rows:
            metadata = {
                'price': float(course.price) if course.price else 0,
                'level': course.level,
                'rating': float(course.rating) if course.rating else 0,
                'student_count': course.student_count,
                'duration_hours': float(course.duration_hours) if course.duration_hours else None,
                'instructor_name': user.name if user else None,
                'instructor_avatar': user.avatar_url if user else None,
            }

            item = FeedItem(
                type='course',
                id=course.id,
                title=course.title,
                description=course.description,
                cover_image=course.cover_image_url,
                tags=course.category_tags or [],
                metadata=metadata,
                created_at=course.created_at
            )
            items.append(item)

        return items

    async def _get_opc_feed_items(self, limit: int) -> list[FeedItem]:
        """Fetch top OPC profiles as feed items."""
        query = (
            select(UserProfile, User)
            .join(User, UserProfile.user_id == User.id)
            .where(User.role == 'learner')
            .where(UserProfile.verified == True)
            .order_by(desc(UserProfile.rating))
            .limit(limit * 2)  # Fetch extra for diversity
        )

        result = await self.db.execute(query)
        rows = result.all()

        # Add slight randomization
        rows = list(rows)
        random.shuffle(rows)
        rows = rows[:limit]

        items = []
        for profile, user in rows:
            skills_list = []
            if profile.skills:
                skills_list = list(profile.skills.keys())[:5]  # Top 5 skills

            metadata = {
                'skills': skills_list,
                'rating': float(profile.rating) if profile.rating else 0,
                'completed_orders': profile.completed_orders,
                'total_orders': profile.total_orders,
                'experience_level': profile.experience_level,
                'hourly_rate': float(profile.hourly_rate) if profile.hourly_rate else None,
                'location': profile.location,
                'avatar_url': user.avatar_url if user else None,
            }

            item = FeedItem(
                type='opc',
                id=user.id,
                title=user.name or 'Anonymous OPC',
                description=profile.bio,
                cover_image=user.avatar_url,
                tags=skills_list,
                metadata=metadata,
                created_at=profile.created_at
            )
            items.append(item)

        return items

    def _interleave_items(
        self,
        orders: list,
        courses: list,
        opcs: list
    ) -> list[FeedItem]:
        """Interleave different content types for variety in the feed.
        Pattern: order, course, order, course, opc, repeat...
        If one type runs out, fill with others.
        """
        result = []
        order_idx = 0
        course_idx = 0
        opc_idx = 0

        # Pattern: order, course, order, course, opc
        pattern = ['order', 'course', 'order', 'course', 'opc']
        pattern_idx = 0

        while (order_idx < len(orders) or
               course_idx < len(courses) or
               opc_idx < len(opcs)):

            item_type = pattern[pattern_idx % len(pattern)]
            added = False

            if item_type == 'order' and order_idx < len(orders):
                result.append(orders[order_idx])
                order_idx += 1
                added = True
            elif item_type == 'course' and course_idx < len(courses):
                result.append(courses[course_idx])
                course_idx += 1
                added = True
            elif item_type == 'opc' and opc_idx < len(opcs):
                result.append(opcs[opc_idx])
                opc_idx += 1
                added = True

            # If pattern type not available, try any available type
            if not added:
                if order_idx < len(orders):
                    result.append(orders[order_idx])
                    order_idx += 1
                elif course_idx < len(courses):
                    result.append(courses[course_idx])
                    course_idx += 1
                elif opc_idx < len(opcs):
                    result.append(opcs[opc_idx])
                    opc_idx += 1
                else:
                    break  # No more items

            pattern_idx += 1

        return result

    async def search(
        self,
        query: str,
        type_filter: str = None,
        page: int = 1,
        page_size: int = 20,
        user_id: int = None
    ) -> SearchResponse:
        """Full-text search across orders, courses, and OPC profiles.

        - Search orders by title, description, skills_required
        - Search courses by title, description, category_tags
        - Search OPC profiles by name, skills, bio
        - Combine results and sort by relevance
        - If user_id, save to search_history
        """
        search_term = f"%{query}%"
        items = []
        total = 0

        # Search orders
        if type_filter in (None, 'all', 'order'):
            order_items = await self._search_orders(search_term)
            items.extend(order_items)

        # Search courses
        if type_filter in (None, 'all', 'course'):
            course_items = await self._search_courses(search_term)
            items.extend(course_items)

        # Search OPC profiles
        if type_filter in (None, 'all', 'opc'):
            opc_items = await self._search_opcs(search_term)
            items.extend(opc_items)

        # Sort by recency
        items.sort(key=lambda x: x.created_at, reverse=True)

        total = len(items)

        # Apply pagination
        start_idx = (page - 1) * page_size
        end_idx = start_idx + page_size
        paginated_items = items[start_idx:end_idx]

        has_more = end_idx < total

        # Save search history if user is authenticated
        if user_id and query.strip():
            await self.save_search_history(user_id, query, total)

        return SearchResponse(
            query=query,
            items=paginated_items,
            total=total,
            page=page,
            page_size=page_size,
            has_more=has_more
        )

    async def _search_orders(self, search_term: str) -> list[FeedItem]:
        """Search orders by title, description, skills_required."""
        query = (
            select(Order, User)
            .join(User, Order.enterprise_id == User.id)
            .where(
                and_(
                    Order.status == 'open',
                    or_(
                        Order.title.ilike(search_term),
                        Order.description.ilike(search_term),
                        Order.skills_required.cast(str).ilike(search_term)
                    )
                )
            )
            .order_by(desc(Order.posted_at))
            .limit(50)
        )

        result = await self.db.execute(query)
        rows = result.all()

        items = []
        for order, user in rows:
            metadata = {
                'budget_min': float(order.budget_min) if order.budget_min else None,
                'budget_max': float(order.budget_max) if order.budget_max else None,
                'timeline_days': order.timeline_days,
                'skills': order.skills_required or [],
                'enterprise_name': user.name if user else None,
                'enterprise_avatar': user.avatar_url if user else None,
            }

            item = FeedItem(
                type='order',
                id=order.id,
                title=order.title,
                description=order.description,
                cover_image=None,
                tags=order.skills_required or [],
                metadata=metadata,
                created_at=order.created_at
            )
            items.append(item)

        return items

    async def _search_courses(self, search_term: str) -> list[FeedItem]:
        """Search courses by title, description, category_tags."""
        query = (
            select(Course, User)
            .join(User, Course.instructor_id == User.id, isouter=True)
            .where(
                and_(
                    Course.status == 'published',
                    or_(
                        Course.title.ilike(search_term),
                        Course.description.ilike(search_term),
                        Course.category_tags.cast(str).ilike(search_term),
                        Course.category.ilike(search_term)
                    )
                )
            )
            .order_by(desc(Course.created_at))
            .limit(50)
        )

        result = await self.db.execute(query)
        rows = result.all()

        items = []
        for course, user in rows:
            metadata = {
                'price': float(course.price) if course.price else 0,
                'level': course.level,
                'rating': float(course.rating) if course.rating else 0,
                'student_count': course.student_count,
                'duration_hours': float(course.duration_hours) if course.duration_hours else None,
                'instructor_name': user.name if user else None,
                'instructor_avatar': user.avatar_url if user else None,
            }

            item = FeedItem(
                type='course',
                id=course.id,
                title=course.title,
                description=course.description,
                cover_image=course.cover_image_url,
                tags=course.category_tags or [],
                metadata=metadata,
                created_at=course.created_at
            )
            items.append(item)

        return items

    async def _search_opcs(self, search_term: str) -> list[FeedItem]:
        """Search OPC profiles by name, skills, bio."""
        query = (
            select(UserProfile, User)
            .join(User, UserProfile.user_id == User.id)
            .where(
                or_(
                    User.name.ilike(search_term),
                    UserProfile.bio.ilike(search_term),
                    UserProfile.skills.cast(str).ilike(search_term),
                    UserProfile.location.ilike(search_term)
                )
            )
            .order_by(desc(UserProfile.rating))
            .limit(50)
        )

        result = await self.db.execute(query)
        rows = result.all()

        items = []
        for profile, user in rows:
            skills_list = []
            if profile.skills:
                skills_list = list(profile.skills.keys())[:5]

            metadata = {
                'skills': skills_list,
                'rating': float(profile.rating) if profile.rating else 0,
                'completed_orders': profile.completed_orders,
                'total_orders': profile.total_orders,
                'experience_level': profile.experience_level,
                'hourly_rate': float(profile.hourly_rate) if profile.hourly_rate else None,
                'location': profile.location,
                'avatar_url': user.avatar_url if user else None,
            }

            item = FeedItem(
                type='opc',
                id=user.id,
                title=user.name or 'Anonymous OPC',
                description=profile.bio,
                cover_image=user.avatar_url,
                tags=skills_list,
                metadata=metadata,
                created_at=profile.created_at
            )
            items.append(item)

        return items

    async def get_trending_searches(self, limit: int = 10) -> list[str]:
        """Get trending search queries from search_history.
        Aggregate top queries from last 7 days.
        """
        seven_days_ago = datetime.utcnow() - timedelta(days=7)

        query = (
            select(SearchHistory.query, func.count(SearchHistory.query).label('count'))
            .where(SearchHistory.created_at >= seven_days_ago)
            .group_by(SearchHistory.query)
            .order_by(desc('count'))
            .limit(limit)
        )

        result = await self.db.execute(query)
        rows = result.all()

        return [row.query for row in rows]

    async def get_user_recent_searches(self, user_id: int, limit: int = 10) -> list[str]:
        """Get user's recent search queries."""
        query = (
            select(SearchHistory.query)
            .where(SearchHistory.user_id == user_id)
            .order_by(desc(SearchHistory.created_at))
            .limit(limit)
        )

        result = await self.db.execute(query)
        rows = result.all()

        # Deduplicate while preserving order
        seen = set()
        unique_queries = []
        for row in rows:
            query_text = row.query
            if query_text not in seen:
                seen.add(query_text)
                unique_queries.append(query_text)

        return unique_queries

    async def save_search_history(self, user_id: int, query: str, result_count: int):
        """Save search query to history."""
        try:
            history = SearchHistory(
                user_id=user_id,
                query=query.strip(),
                result_count=result_count
            )
            self.db.add(history)
            await self.db.commit()
        except Exception as e:
            logger.error(f"Failed to save search history: {e}")
            await self.db.rollback()

    async def clear_user_search_history(self, user_id: int):
        """Clear user's search history."""
        try:
            query = select(SearchHistory).where(SearchHistory.user_id == user_id)
            result = await self.db.execute(query)
            rows = result.scalars().all()

            for row in rows:
                await self.db.delete(row)

            await self.db.commit()
        except Exception as e:
            logger.error(f"Failed to clear search history: {e}")
            await self.db.rollback()


# Service instance
feed_service = FeedService
