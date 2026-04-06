"""
CheckIn model for user attendance and study tracking.
Manages daily check-ins, milestone proofs, and attendance records.
"""
from datetime import date
from typing import TYPE_CHECKING, Optional

from sqlalchemy import (
    BigInteger, Date, Enum, ForeignKey, Index, String, Text, UniqueConstraint
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.group_buy import GroupBuy
    from app.models.assignment import Assignment


class CheckIn(Base, TimestampMixin):
    """
    CheckIn model representing user check-ins for study tracking.
    
    Tracks daily study check-ins, milestone proof submissions, and attendance.
    Supports both group buy and assignment contexts.
    """
    
    __tablename__ = "check_ins"
    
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
        comment="User who checked in"
    )
    group_buy_id: Mapped[Optional[int]] = mapped_column(
        BigInteger,
        ForeignKey('group_buys.id'),
        nullable=True,
        comment="Optional group buy context"
    )
    assignment_id: Mapped[Optional[int]] = mapped_column(
        BigInteger,
        ForeignKey('assignments.id'),
        nullable=True,
        comment="Optional assignment context"
    )
    check_in_date: Mapped[date] = mapped_column(
        Date,
        nullable=False,
        comment="The calendar date of check-in"
    )
    check_in_type: Mapped[str] = mapped_column(
        Enum(
            'daily_study', 'milestone_proof', 'attendance',
            name='check_in_type'
        ),
        nullable=False,
        comment="Type of check-in"
    )
    proof_url: Mapped[Optional[str]] = mapped_column(
        String(500),
        nullable=True,
        comment="Photo/screenshot URL as proof"
    )
    notes: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
        comment="Optional notes from user"
    )
    status: Mapped[str] = mapped_column(
        Enum(
            'pending', 'verified', 'rejected',
            name='check_in_status'
        ),
        default='pending',
        comment="Verification status"
    )
    verified_by: Mapped[Optional[int]] = mapped_column(
        BigInteger,
        ForeignKey('users.id'),
        nullable=True,
        comment="User who verified this check-in"
    )
    
    # Relationships
    user: Mapped["User"] = relationship(
        "User",
        foreign_keys=[user_id],
        backref="check_ins"
    )
    verifier: Mapped[Optional["User"]] = relationship(
        "User",
        foreign_keys=[verified_by],
        backref="verified_check_ins"
    )
    group_buy: Mapped[Optional["GroupBuy"]] = relationship(
        "GroupBuy",
        backref="check_ins"
    )
    assignment: Mapped[Optional["Assignment"]] = relationship(
        "Assignment",
        backref="check_ins"
    )
    
    # Table indexes and constraints
    __table_args__ = (
        Index('ix_check_ins_user_id', 'user_id'),
        Index('ix_check_ins_group_buy_id', 'group_buy_id'),
        Index('ix_check_ins_assignment_id', 'assignment_id'),
        Index('ix_check_ins_check_in_date', 'check_in_date'),
        Index('ix_check_ins_status', 'status'),
        Index('ix_check_ins_verified_by', 'verified_by'),
        UniqueConstraint(
            'user_id', 'group_buy_id', 'check_in_date',
            name='uq_check_in_user_group_date'
        ),
    )
