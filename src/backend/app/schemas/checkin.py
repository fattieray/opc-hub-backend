"""
Check-in schemas for request/response models.
"""
from pydantic import BaseModel
from datetime import date, datetime
from typing import Optional, List
from enum import Enum


class CheckInTypeEnum(str, Enum):
    daily_study = "daily_study"
    milestone_proof = "milestone_proof"
    attendance = "attendance"


class CheckInCreate(BaseModel):
    group_buy_id: Optional[int] = None
    assignment_id: Optional[int] = None
    check_in_type: CheckInTypeEnum = CheckInTypeEnum.daily_study
    notes: Optional[str] = None
    proof_url: Optional[str] = None


class CheckInResponse(BaseModel):
    id: int
    user_id: int
    group_buy_id: Optional[int]
    assignment_id: Optional[int]
    check_in_date: date
    check_in_type: str
    notes: Optional[str]
    proof_url: Optional[str]
    status: str
    verified_by: Optional[int]
    created_at: datetime
    model_config = {"from_attributes": True}


class CheckInRuleCreate(BaseModel):
    group_buy_id: Optional[int] = None
    assignment_id: Optional[int] = None
    frequency: str = "weekly"  # daily, weekly, per_milestone
    required_count_per_period: int = 3
    penalty_type: str = "warning"  # warning, fee_deduction, removal


class CheckInRuleResponse(BaseModel):
    id: int
    group_buy_id: Optional[int]
    assignment_id: Optional[int]
    frequency: str
    required_count_per_period: int
    penalty_type: str
    is_active: bool
    model_config = {"from_attributes": True}


class CheckInStats(BaseModel):
    total_check_ins: int
    missed_days: int
    attendance_rate: float  # 0-100
    current_streak: int
    longest_streak: int


class MemberAttendance(BaseModel):
    user_id: int
    nickname: str
    role: str
    check_in_count: int
    missed_count: int
    attendance_rate: float
    status: str  # normal, warning, danger


class AttendanceReport(BaseModel):
    group_buy_id: int
    overall_rate: float
    rule: Optional[CheckInRuleResponse]
    members: List[MemberAttendance]


class CheckInVerify(BaseModel):
    status: str  # verified or rejected
