"""
Admin schemas for request/response models.

Defines Pydantic models for admin operations including:
- Dashboard statistics
- Agent log management
- Intervention queue
- User management
- Order overview
- Agent quality metrics
"""
from datetime import datetime, date
from decimal import Decimal
from typing import Optional, Any, List
from pydantic import BaseModel, ConfigDict, Field

from app.schemas.common import PaginatedResponse


# ============ Dashboard Schemas ============

class AdminDashboardResponse(BaseModel):
    """Overview statistics for admin dashboard."""
    total_users: int
    total_orders: int
    total_courses: int
    active_assignments: int
    open_orders: int


# ============ Agent Log Schemas ============

class AgentLogListEntry(BaseModel):
    """Single agent log entry for list view."""
    id: int
    agent_type: str
    user_id: int
    session_id: str
    latency_ms: Optional[int] = None
    error: Optional[str] = None
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


class AgentLogListResponse(BaseModel):
    """Paginated agent logs response."""
    items: List[AgentLogListEntry]
    total: int
    page: int
    page_size: int
    total_pages: int


class AgentLogDetail(BaseModel):
    """Full agent log entry with session data."""
    id: int
    agent_type: str
    user_id: int
    session_id: str
    input_data: Optional[dict[str, Any]] = None
    output_data: Optional[dict[str, Any]] = None
    human_override: Optional[dict[str, Any]] = None
    latency_ms: Optional[int] = None
    error: Optional[str] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    model_config = ConfigDict(from_attributes=True)


# ============ Intervention Schemas ============

class InterventionItem(BaseModel):
    """Flagged agent interaction needing human review."""
    id: int
    agent_type: str
    user_id: int
    session_id: str
    error: Optional[str] = None
    created_at: datetime
    # Flags can indicate: low_confidence, error, user_complaint, etc.
    flags: List[str] = []
    
    model_config = ConfigDict(from_attributes=True)


class InterventionQueueResponse(BaseModel):
    """Paginated list of intervention items."""
    items: List[InterventionItem]
    total: int
    page: int
    page_size: int
    total_pages: int


class ResolveInterventionRequest(BaseModel):
    """Request to resolve an intervention."""
    resolution_note: str = Field(..., min_length=1, max_length=1000)


# ============ User Management Schemas ============

class UserListEntry(BaseModel):
    """User entry for admin user list."""
    id: int
    name: Optional[str] = None
    phone: Optional[str] = None
    role: str
    status: str
    created_at: datetime
    last_login_at: Optional[datetime] = None
    
    model_config = ConfigDict(from_attributes=True)


class UserManagementResponse(BaseModel):
    """Paginated user list for admin."""
    items: List[UserListEntry]
    total: int
    page: int
    page_size: int
    total_pages: int


class UpdateUserStatusRequest(BaseModel):
    """Request to update user status."""
    status: str  # 'active' or 'suspended'


# ============ Order Overview Schemas ============

class OrderStatusCount(BaseModel):
    """Count of orders by status."""
    status: str
    count: int


class OrderOverviewResponse(BaseModel):
    """Orders grouped by status with counts."""
    total: int
    by_status: List[OrderStatusCount]


# ============ Agent Quality Metrics Schemas ============

class AgentQualityMetrics(BaseModel):
    """Per-agent quality statistics."""
    agent_type: str
    total_sessions: int
    total_interactions: int
    avg_turns_per_session: float
    avg_latency_ms: Optional[float] = None
    completion_rate: float  # Sessions without errors
    error_rate: float  # Percentage of interactions with errors
    human_override_count: int


class AgentQualityMetricsResponse(BaseModel):
    """Response containing quality metrics for one or all agents."""
    metrics: List[AgentQualityMetrics]
    date_from: Optional[date] = None
    date_to: Optional[date] = None


# ============ Query Parameter Schemas ============

class AgentLogQueryParams(BaseModel):
    """Query parameters for agent logs endpoint."""
    agent_type: Optional[str] = None
    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=20, ge=1, le=100)
    date_from: Optional[date] = None
    date_to: Optional[date] = None


class InterventionQueryParams(BaseModel):
    """Query parameters for intervention queue."""
    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=20, ge=1, le=100)


class UserQueryParams(BaseModel):
    """Query parameters for user management."""
    role: Optional[str] = None
    status: Optional[str] = None
    page: int = Field(default=1, ge=1)
    page_size: int = Field(default=20, ge=1, le=100)
    search: Optional[str] = None


class AgentQualityQueryParams(BaseModel):
    """Query parameters for agent quality metrics."""
    agent_type: Optional[str] = None
    date_from: Optional[date] = None
    date_to: Optional[date] = None
