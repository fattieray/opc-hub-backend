"""
Assignment and Milestone models for project execution.
Manages active projects, milestones, and deliverables.
"""
from datetime import date, datetime
from decimal import Decimal
from typing import TYPE_CHECKING, Optional

from sqlalchemy import (
    BigInteger, Date, DateTime, Enum, ForeignKey, Index, Integer, Numeric, String, Text
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.models.user import User
    from app.models.order import Order


class Assignment(Base, TimestampMixin):
    """
    Assignment model representing an accepted project.
    
    Links an order to an OPC user with agreed terms and tracks
    project execution status.
    """
    
    __tablename__ = "assignments"
    
    id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
        comment="Primary key ID"
    )
    order_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey('orders.id'),
        nullable=False,
        comment="Linked order"
    )
    opc_user_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey('users.id'),
        nullable=False,
        comment="Assigned OPC user"
    )
    agreed_budget: Mapped[Optional[Decimal]] = mapped_column(
        Numeric(10, 2),
        nullable=True,
        comment="Agreed project budget"
    )
    agreed_timeline_days: Mapped[Optional[int]] = mapped_column(
        Integer,
        nullable=True,
        comment="Agreed timeline in days"
    )
    status: Mapped[str] = mapped_column(
        Enum(
            'pending_start', 'active', 'completed', 'disputed', 'cancelled',
            name='assignment_status'
        ),
        default='pending_start',
        comment="Assignment status"
    )
    accepted_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        comment="When assignment was accepted"
    )
    start_date: Mapped[Optional[date]] = mapped_column(
        Date,
        nullable=True,
        comment="Project start date"
    )
    deadline_date: Mapped[Optional[date]] = mapped_column(
        Date,
        nullable=True,
        comment="Project deadline date"
    )
    completed_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        comment="Project completion timestamp"
    )
    
    # Relationships
    order: Mapped["Order"] = relationship(
        "Order",
        backref="assignment"
    )
    opc: Mapped["User"] = relationship(
        "User",
        backref="assignments"
    )
    milestones: Mapped[list["Milestone"]] = relationship(
        "Milestone",
        back_populates="assignment",
        order_by="Milestone.sequence_number"
    )
    
    # Table indexes
    __table_args__ = (
        Index('ix_assignments_order_id', 'order_id'),
        Index('ix_assignments_opc_user_id', 'opc_user_id'),
        Index('ix_assignments_status', 'status'),
    )


class Milestone(Base, TimestampMixin):
    """
    Milestone model representing project milestones/deliverables.
    
    Tracks individual deliverables within an assignment with
    submission and approval workflow.
    """
    
    __tablename__ = "milestones"
    
    id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
        comment="Primary key ID"
    )
    assignment_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey('assignments.id'),
        nullable=False,
        comment="Parent assignment"
    )
    sequence_number: Mapped[int] = mapped_column(
        Integer,
        nullable=False,
        comment="Order within assignment"
    )
    title: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
        comment="Milestone title"
    )
    requirements: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
        comment="Milestone requirements/description"
    )
    due_date: Mapped[Optional[date]] = mapped_column(
        Date,
        nullable=True,
        comment="Milestone due date"
    )
    status: Mapped[str] = mapped_column(
        Enum(
            'pending', 'in_progress', 'submitted', 'approved', 'rejected',
            name='milestone_status'
        ),
        default='pending',
        comment="Milestone status"
    )
    submission_url: Mapped[Optional[str]] = mapped_column(
        String(500),
        nullable=True,
        comment="Deliverable submission URL"
    )
    submission_notes: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
        comment="Notes from submitter"
    )
    submitted_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        comment="Submission timestamp"
    )
    approved_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        comment="Approval timestamp"
    )
    reviewer_feedback: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
        comment="Feedback from reviewer"
    )
    
    # Relationships
    assignment: Mapped["Assignment"] = relationship(
        "Assignment",
        back_populates="milestones"
    )
