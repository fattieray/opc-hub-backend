"""
AgentLog model for tracking AI agent interactions.
Logs all agent conversations, inputs, outputs, and performance metrics.
"""
from typing import TYPE_CHECKING, Any, Optional

from sqlalchemy import (
    BigInteger, Enum, ForeignKey, Index, Integer, JSON, String, Text
)
from sqlalchemy.orm import Mapped, mapped_column, relationship

from app.models.base import Base, TimestampMixin

if TYPE_CHECKING:
    from app.models.user import User


class AgentLog(Base, TimestampMixin):
    """
    AgentLog model for tracking AI agent interactions.
    
    Records all agent conversations including:
    - Career Agent assessments
    - Sales Agent interactions
    - Demand Agent order processing
    - PM Agent matching
    
    Also tracks latency, errors, and human overrides.
    """
    
    __tablename__ = "agent_logs"
    
    id: Mapped[int] = mapped_column(
        BigInteger,
        primary_key=True,
        autoincrement=True,
        comment="Primary key ID"
    )
    agent_type: Mapped[str] = mapped_column(
        Enum('career', 'sales', 'demand', 'pm', name='agent_type'),
        nullable=False,
        comment="Type of AI agent"
    )
    user_id: Mapped[int] = mapped_column(
        BigInteger,
        ForeignKey('users.id'),
        nullable=False,
        comment="User interacting with agent"
    )
    session_id: Mapped[str] = mapped_column(
        String(64),
        nullable=False,
        comment="Session identifier for conversation"
    )
    input_data: Mapped[Optional[dict[str, Any]]] = mapped_column(
        JSON,
        nullable=True,
        comment="Input data to agent (avoid 'input' reserved word)"
    )
    output_data: Mapped[Optional[dict[str, Any]]] = mapped_column(
        JSON,
        nullable=True,
        comment="Agent output/response"
    )
    human_override: Mapped[Optional[dict[str, Any]]] = mapped_column(
        JSON,
        nullable=True,
        comment="Human override/correction data"
    )
    latency_ms: Mapped[Optional[int]] = mapped_column(
        Integer,
        nullable=True,
        comment="Response latency in milliseconds"
    )
    error: Mapped[Optional[str]] = mapped_column(
        Text,
        nullable=True,
        comment="Error message if any"
    )
    
    # Relationships
    user: Mapped["User"] = relationship("User")
    
    # Table indexes
    __table_args__ = (
        Index('ix_agent_logs_agent_type', 'agent_type'),
        Index('ix_agent_logs_user_id', 'user_id'),
        Index('ix_agent_logs_session_id', 'session_id'),
        Index('ix_agent_logs_created_at', 'created_at'),
    )
