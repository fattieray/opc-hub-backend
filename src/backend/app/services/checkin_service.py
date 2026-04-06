"""
Check-in service for managing user attendance and study tracking.
"""
import logging
from datetime import date, datetime, timedelta
from typing import Optional, List

from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, func, and_, desc
from sqlalchemy.orm import selectinload

from app.models.checkin import CheckIn
from app.models.checkin_rule import CheckInRule
from app.models.group_buy import GroupBuy
from app.models.group_buy_member import GroupBuyMember
from app.models.user import User
from app.schemas.checkin import (
    CheckInCreate, CheckInRuleCreate, CheckInStats, 
    MemberAttendance, AttendanceReport, CheckInRuleResponse
)
from app.core.exceptions import NotFoundException, ForbiddenException, ConflictException, ValidationException

logger = logging.getLogger(__name__)


class CheckInService:
    """Service for managing check-ins, attendance tracking, and rules."""
    
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def record_check_in(self, user_id: int, data: CheckInCreate) -> CheckIn:
        """Record a new check-in for a user.
        
        Validates that group_buy/assignment exists, checks for duplicate 
        same-day check-in (using unique constraint), creates CheckIn record.
        """
        today = date.today()
        
        # Validate group_buy exists if provided
        if data.group_buy_id:
            result = await self.db.execute(
                select(GroupBuy).where(GroupBuy.id == data.group_buy_id)
            )
            if not result.scalar_one_or_none():
                raise NotFoundException(f"Group buy {data.group_buy_id} not found")
        
        # Validate assignment exists if provided
        if data.assignment_id:
            from app.models.assignment import Assignment
            result = await self.db.execute(
                select(Assignment).where(Assignment.id == data.assignment_id)
            )
            if not result.scalar_one_or_none():
                raise NotFoundException(f"Assignment {data.assignment_id} not found")
        
        # Check for duplicate check-in (same user, group, date)
        if data.group_buy_id:
            existing = await self.db.execute(
                select(CheckIn).where(
                    and_(
                        CheckIn.user_id == user_id,
                        CheckIn.group_buy_id == data.group_buy_id,
                        CheckIn.check_in_date == today
                    )
                )
            )
            if existing.scalar_one_or_none():
                raise ConflictException("You have already checked in today for this group")
        
        # Create check-in record
        check_in = CheckIn(
            user_id=user_id,
            group_buy_id=data.group_buy_id,
            assignment_id=data.assignment_id,
            check_in_date=today,
            check_in_type=data.check_in_type.value,
            notes=data.notes,
            proof_url=data.proof_url,
            status='pending'
        )
        self.db.add(check_in)
        await self.db.commit()
        await self.db.refresh(check_in)
        logger.info(f"User {user_id} checked in for group {data.group_buy_id}")
        return check_in
    
    async def get_check_in_history(
        self, 
        user_id: int, 
        group_buy_id: Optional[int] = None, 
        assignment_id: Optional[int] = None,
        skip: int = 0, 
        limit: int = 20
    ) -> tuple[List[CheckIn], int]:
        """Get paginated check-in history for a user.
        
        Filtered by group_buy_id or assignment_id if provided.
        """
        # Build base query
        query = select(CheckIn).where(CheckIn.user_id == user_id)
        
        # Apply filters
        if group_buy_id:
            query = query.where(CheckIn.group_buy_id == group_buy_id)
        
        if assignment_id:
            query = query.where(CheckIn.assignment_id == assignment_id)
        
        # Order by date desc
        query = query.order_by(desc(CheckIn.check_in_date))
        
        # Get total count
        count_query = select(func.count()).select_from(query.subquery())
        total_result = await self.db.execute(count_query)
        total = total_result.scalar()
        
        # Apply pagination
        query = query.offset(skip).limit(limit)
        
        result = await self.db.execute(query)
        check_ins = result.scalars().all()
        
        return list(check_ins), total
    
    async def get_attendance_stats(
        self, 
        user_id: int, 
        group_buy_id: int
    ) -> CheckInStats:
        """Calculate attendance statistics for a user in a group buy."""
        # Get total check-ins
        total_result = await self.db.execute(
            select(func.count(CheckIn.id)).where(
                and_(
                    CheckIn.user_id == user_id,
                    CheckIn.group_buy_id == group_buy_id,
                    CheckIn.status == 'verified'
                )
            )
        )
        total_check_ins = total_result.scalar() or 0
        
        # Get check-in rule for the group
        rule = await self.get_check_in_rule(group_buy_id)
        
        # Calculate missed days based on rule
        missed_days = 0
        if rule:
            # Get group buy start date (use created_at as proxy)
            group_result = await self.db.execute(
                select(GroupBuy.created_at).where(GroupBuy.id == group_buy_id)
            )
            group_created = group_result.scalar()
            
            if group_created:
                days_since_start = (date.today() - group_created.date()).days + 1
                
                if rule.frequency == 'daily':
                    expected_check_ins = days_since_start * rule.required_count_per_period
                elif rule.frequency == 'weekly':
                    weeks = max(1, days_since_start // 7)
                    expected_check_ins = weeks * rule.required_count_per_period
                else:  # per_milestone
                    expected_check_ins = rule.required_count_per_period
                
                missed_days = max(0, expected_check_ins - total_check_ins)
        
        # Calculate attendance rate
        total_days = total_check_ins + missed_days if (total_check_ins + missed_days) > 0 else 1
        attendance_rate = round((total_check_ins / total_days) * 100, 2)
        
        # Calculate streaks
        current_streak, longest_streak = await self._calculate_streaks(user_id, group_buy_id)
        
        return CheckInStats(
            total_check_ins=total_check_ins,
            missed_days=missed_days,
            attendance_rate=attendance_rate,
            current_streak=current_streak,
            longest_streak=longest_streak
        )
    
    async def _calculate_streaks(self, user_id: int, group_buy_id: int) -> tuple[int, int]:
        """Calculate current and longest streak of consecutive check-ins."""
        # Get all verified check-in dates ordered
        result = await self.db.execute(
            select(CheckIn.check_in_date).where(
                and_(
                    CheckIn.user_id == user_id,
                    CheckIn.group_buy_id == group_buy_id,
                    CheckIn.status == 'verified'
                )
            ).order_by(CheckIn.check_in_date)
        )
        dates = [row[0] for row in result.all()]
        
        if not dates:
            return 0, 0
        
        # Calculate longest streak
        longest_streak = 1
        current_streak_count = 1
        
        for i in range(1, len(dates)):
            if (dates[i] - dates[i-1]).days == 1:
                current_streak_count += 1
                longest_streak = max(longest_streak, current_streak_count)
            elif (dates[i] - dates[i-1]).days > 1:
                current_streak_count = 1
        
        # Calculate current streak (from today backwards)
        current_streak = 0
        today = date.today()
        
        # Check if checked in today
        if dates and dates[-1] == today:
            current_streak = 1
            for i in range(len(dates) - 2, -1, -1):
                if (dates[i + 1] - dates[i]).days == 1:
                    current_streak += 1
                else:
                    break
        # Check if checked in yesterday (streak continues)
        elif dates and dates[-1] == today - timedelta(days=1):
            current_streak = 1
            for i in range(len(dates) - 2, -1, -1):
                if (dates[i + 1] - dates[i]).days == 1:
                    current_streak += 1
                else:
                    break
        
        return current_streak, longest_streak
    
    async def verify_check_in(
        self, 
        checkin_id: int, 
        verifier_id: int, 
        status: str
    ) -> CheckIn:
        """Verify or reject a check-in."""
        if status not in ['verified', 'rejected']:
            raise ValidationException("Status must be 'verified' or 'rejected'")
        
        result = await self.db.execute(
            select(CheckIn).where(CheckIn.id == checkin_id)
        )
        check_in = result.scalar_one_or_none()
        
        if not check_in:
            raise NotFoundException(f"Check-in {checkin_id} not found")
        
        check_in.status = status
        check_in.verified_by = verifier_id
        
        await self.db.commit()
        await self.db.refresh(check_in)
        logger.info(f"Check-in {checkin_id} {status} by user {verifier_id}")
        return check_in
    
    async def create_check_in_rule(self, data: CheckInRuleCreate) -> CheckInRule:
        """Create a new check-in rule."""
        # Validate group_buy exists if provided
        if data.group_buy_id:
            result = await self.db.execute(
                select(GroupBuy).where(GroupBuy.id == data.group_buy_id)
            )
            if not result.scalar_one_or_none():
                raise NotFoundException(f"Group buy {data.group_buy_id} not found")
        
        # Validate assignment exists if provided
        if data.assignment_id:
            from app.models.assignment import Assignment
            result = await self.db.execute(
                select(Assignment).where(Assignment.id == data.assignment_id)
            )
            if not result.scalar_one_or_none():
                raise NotFoundException(f"Assignment {data.assignment_id} not found")
        
        # Validate frequency
        if data.frequency not in ['daily', 'weekly', 'per_milestone']:
            raise ValidationException("Frequency must be 'daily', 'weekly', or 'per_milestone'")
        
        # Validate penalty_type
        if data.penalty_type not in ['warning', 'fee_deduction', 'removal']:
            raise ValidationException("Penalty type must be 'warning', 'fee_deduction', or 'removal'")
        
        rule = CheckInRule(
            group_buy_id=data.group_buy_id,
            assignment_id=data.assignment_id,
            frequency=data.frequency,
            required_count_per_period=data.required_count_per_period,
            penalty_type=data.penalty_type,
            is_active=True
        )
        self.db.add(rule)
        await self.db.commit()
        await self.db.refresh(rule)
        logger.info(f"Created check-in rule for group {data.group_buy_id}")
        return rule
    
    async def get_check_in_rule(self, group_buy_id: int) -> Optional[CheckInRule]:
        """Get active check-in rule for a group buy."""
        result = await self.db.execute(
            select(CheckInRule).where(
                and_(
                    CheckInRule.group_buy_id == group_buy_id,
                    CheckInRule.is_active == True
                )
            )
        )
        return result.scalar_one_or_none()
    
    async def check_attendance_compliance(
        self, 
        user_id: int, 
        group_buy_id: int
    ) -> bool:
        """Check if user meets minimum attendance requirement."""
        rule = await self.get_check_in_rule(group_buy_id)
        
        # No rule exists = 100% compliance
        if not rule:
            return True
        
        stats = await self.get_attendance_stats(user_id, group_buy_id)
        
        # Simple compliance: attendance rate >= 80%
        return stats.attendance_rate >= 80.0
    
    async def get_attendance_report(self, group_buy_id: int) -> AttendanceReport:
        """Generate attendance report for a group buy."""
        # Check group buy exists
        result = await self.db.execute(
            select(GroupBuy).where(GroupBuy.id == group_buy_id)
        )
        if not result.scalar_one_or_none():
            raise NotFoundException(f"Group buy {group_buy_id} not found")
        
        # Get check-in rule
        rule = await self.get_check_in_rule(group_buy_id)
        rule_response = None
        if rule:
            rule_response = CheckInRuleResponse.model_validate(rule)
        
        # Get all active members
        member_query = (
            select(GroupBuyMember, User)
            .join(User, GroupBuyMember.user_id == User.id)
            .where(
                and_(
                    GroupBuyMember.group_buy_id == group_buy_id,
                    GroupBuyMember.status == 'active'
                )
            )
        )
        member_result = await self.db.execute(member_query)
        
        members = []
        total_rate = 0.0
        member_count = 0
        
        for member, user in member_result.all():
            stats = await self.get_attendance_stats(member.user_id, group_buy_id)
            
            # Determine status
            if stats.attendance_rate >= 80:
                status = "normal"
            elif stats.attendance_rate >= 60:
                status = "warning"
            else:
                status = "danger"
            
            members.append(MemberAttendance(
                user_id=member.user_id,
                nickname=user.name or f"User {member.user_id}",
                role=member.role,
                check_in_count=stats.total_check_ins,
                missed_count=stats.missed_days,
                attendance_rate=stats.attendance_rate,
                status=status
            ))
            
            total_rate += stats.attendance_rate
            member_count += 1
        
        # Calculate overall rate
        overall_rate = round(total_rate / member_count, 2) if member_count > 0 else 100.0
        
        return AttendanceReport(
            group_buy_id=group_buy_id,
            overall_rate=overall_rate,
            rule=rule_response,
            members=members
        )
