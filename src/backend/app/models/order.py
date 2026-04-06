"""
Order model for enterprise service requests.
Manages project postings, requirements, and matching status.
"""
from datetime import date, datetime
from decimal import Decimal
from typing import TYPE_CHECKING, Any, Optional

from sqlalchemy import (
    BigInteger, Date, DateTime, Enum, ForeignKey, Index, Integer, JSON, Numeric, String, Text
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.models.user import User


class Order(Base, TimestampMixin):
    """
    Order model representing an enterprise service request.
    
    Contains project requirements, budget, timeline, and matching status.
    Orders go through a lifecycle: draft -> open -> matching -> in_progress -> delivered -> completed
    """
    
    __tablename__ = "orders"
    
    id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
        comment="Primary key ID"
    )
    enterprise_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey('users.id'),
        nullable=False,
        comment="Enterprise user who posted"
    )
    title: Mapped[str] = mapped_column(
        String(200),
        nullable=False,
        comment="Project title"
    )
    description: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
        comment="Detailed project description"
    )
    category: Mapped[Optional[str]] = mapped_column(
        String(50),
        nullable=True,
        comment="Primary category"
    )
    subcategory: Mapped[Optional[str]] = mapped_column(
        String(50),
        nullable=True,
        comment="Subcategory"
    )
    budget_min: Mapped[Optional[Decimal]] = mapped_column(
        Numeric(10, 2),
        nullable=True,
        comment="Minimum budget"
    )
    budget_max: Mapped[Optional[Decimal]] = mapped_column(
        Numeric(10, 2),
        nullable=True,
        comment="Maximum budget"
    )
    timeline_days: Mapped[Optional[int]] = mapped_column(
        Integer,
        nullable=True,
        comment="Expected timeline in days"
    )
    skills_required: Mapped[Optional[list[str]]] = mapped_column(
        JSON,
        nullable=True,
        comment='Required skills, e.g., ["SEO", "Content"]'
    )
    deliverables: Mapped[Optional[list[str]]] = mapped_column(
        JSON,
        nullable=True,
        comment='Expected deliverables, e.g., ["audit report", "strategy doc"]'
    )
    status: Mapped[str] = mapped_column(
        Enum(
            'draft', 'open', 'matching', 'in_progress', 
            'delivered', 'completed', 'cancelled',
            name='order_status'
        ),
        default='draft',
        comment="Order status in lifecycle"
    )
    difficulty_level: Mapped[Optional[str]] = mapped_column(
        Enum('easy', 'intermediate', 'advanced', 'expert', name='difficulty_level'),
        nullable=True,
        comment="Project difficulty assessment"
    )
    posted_at: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        comment="When order was posted publicly"
    )
    deadline: Mapped[Optional[datetime]] = mapped_column(
        DateTime(timezone=True),
        nullable=True,
        comment="Project deadline"
    )
    total_paid: Mapped[Decimal] = mapped_column(
        Numeric(10, 2),
        nullable=False,
        default=Decimal("0"),
        comment="Total amount paid for this order"
    )
    
    # Relationships
    enterprise: Mapped["User"] = relationship(
        "User",
        backref="posted_orders"
    )
    applications: Mapped[list["Application"]] = relationship(  # type: ignore
        "Application",
        back_populates="order"
    )
    
    # Table indexes
    __table_args__ = (
        Index('ix_orders_enterprise_id', 'enterprise_id'),
        Index('ix_orders_status', 'status'),
        Index('ix_orders_category', 'category'),
        Index('ix_orders_posted_at', 'posted_at'),
    )
