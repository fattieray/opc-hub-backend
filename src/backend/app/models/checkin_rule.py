"""
CheckInRule model for check-in rule configuration.
Defines rules for check-in frequency, requirements, and penalties.
"""
from typing import TYPE_CHECKING, Optional

from sqlalchemy import (
    BigInteger, Boolean, Enum, ForeignKey, Index, Integer
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.models.group_buy import GroupBuy
    from app.models.assignment import Assignment


class CheckInRule(Base, TimestampMixin):
    """
    CheckInRule model representing check-in rules for groups or assignments.
    
    Defines how often users must check in, required counts, and penalties
    for missing check-ins.
    """
    
    __tablename__ = "check_in_rules"
    
    id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
        comment="Primary key ID"
    )
    group_buy_id: Mapped[Optional[int]] = mapped_column(
        BigInteger,
        ForeignKey('group_buys.id'),
        nullable=True,
        comment="Optional group buy this rule applies to"
    )
    assignment_id: Mapped[Optional[int]] = mapped_column(
        BigInteger,
        ForeignKey('assignments.id'),
        nullable=True,
        comment="Optional assignment this rule applies to"
    )
    frequency: Mapped[str] = mapped_column(
        Enum(
            'daily', 'weekly', 'per_milestone',
            name='check_in_frequency'
        ),
        nullable=False,
        comment="Check-in frequency requirement"
    )
    required_count_per_period: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        default=1,
        comment="Required check-ins per period"
    )
    penalty_type: Mapped[str] = mapped_column(
        Enum(
            'warning', 'fee_deduction', 'removal',
            name='check_in_penalty_type'
        ),
        default='warning',
        comment="Penalty for missing check-ins"
    )
    is_active: Mapped[bool] = mapped_column(
        Boolean,
        nullable=False,
        default=True,
        comment="Whether this rule is active"
    )
    
    # Relationships
    group_buy: Mapped[Optional["GroupBuy"]] = relationship(
        "GroupBuy",
        backref="check_in_rules"
    )
    assignment: Mapped[Optional["Assignment"]] = relationship(
        "Assignment",
        backref="check_in_rules"
    )
    
    # Table indexes
    __table_args__ = (
        Index('ix_check_in_rules_group_buy_id', 'group_buy_id'),
        Index('ix_check_in_rules_assignment_id', 'assignment_id'),
        Index('ix_check_in_rules_is_active', 'is_active'),
    )
