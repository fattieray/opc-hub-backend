"""
GroupBuyVote model for voting on applications in group buys.
Enables democratic selection of service providers by group members.
"""
from datetime import datetime
from typing import TYPE_CHECKING

from sqlalchemy import (
    BigInteger, DateTime, Enum, ForeignKey, Index, String, UniqueConstraint
)
from sqlalchemy.orm import Mapped, mapped_column, relationship
from sqlalchemy.sql import func

from app.models.base import Base


if TYPE_CHECKING:
    from app.models.user import User
    from app.models.group_buy import GroupBuy
    from app.models.application import Application


class GroupBuyVote(Base):
    """
    GroupBuyVote model representing a member's vote on an application.
    
    Group members vote to approve or reject applications for their group buy.
    """
    
    __tablename__ = "group_buy_votes"
    
    id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
        comment="Primary key ID"
    )
    group_buy_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey('group_buys.id', ondelete='CASCADE'),
        nullable=False,
        comment="Group buy this vote belongs to"
    )
    application_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey('applications.id'),
        nullable=False,
        comment="Application being voted on"
    )
    user_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey('users.id'),
        nullable=False,
        comment="User who cast the vote"
    )
    vote: Mapped[str] = mapped_column(
        Enum('approve', 'reject', name='group_buy_vote_type'),
        nullable=False,
        comment="Vote choice: approve or reject"
    )
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True),
        server_default=func.now(),
        nullable=False,
        comment="Vote timestamp"
    )
    
    # Relationships
    group_buy: Mapped["GroupBuy"] = relationship(
        "GroupBuy",
        back_populates="votes"
    )
    user: Mapped["User"] = relationship(
        "User",
        backref="group_buy_votes"
    )
    application: Mapped["Application"] = relationship(
        "Application",
        backref="group_buy_votes"
    )
    
    # Table constraints and indexes
    __table_args__ = (
        UniqueConstraint('group_buy_id', 'application_id', 'user_id', name='uq_group_buy_app_user'),
        Index('ix_group_buy_votes_group_buy_id', 'group_buy_id'),
        Index('ix_group_buy_votes_application_id', 'application_id'),
        Index('ix_group_buy_votes_user_id', 'user_id'),
    )
