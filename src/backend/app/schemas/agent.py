"""
Agent schemas for request/response models.

Defines Pydantic models for AI agent interactions including:
- Agent chat requests and responses
- Agent log entries
"""
from datetime import datetime
from typing import Optional, Any
from pydantic import BaseModel, ConfigDict


class AgentChatRequest(BaseModel):
    """Request model for agent chat."""
    session_id: Optional[str] = None  # Auto-generate if not provided
    message: str
    context: Optional[dict] = None


class AgentChatResponse(BaseModel):
    """Response model for agent chat."""
    session_id: str
    agent_type: str
    response: str
    suggestions: list[str] = []
    structured_data: Optional[dict] = None
    error: bool = False


class AgentLogEntry(BaseModel):
    """Single agent log entry."""
    id: int
    agent_type: str
    user_id: int
    session_id: str
    input_data: Optional[dict] = None
    output_data: Optional[dict] = None
    latency_ms: Optional[int] = None
    error: Optional[str] = None
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


class AgentLogsResponse(BaseModel):
    """Response model for agent logs query."""
    total: int
    limit: int
    offset: int
    logs: list[AgentLogEntry]


class AgentLogQueryParams(BaseModel):
    """Query parameters for agent logs."""
    agent_type: Optional[str] = None
    user_id: Optional[int] = None
    session_id: Optional[str] = None
    limit: int = 20
    offset: int = 0


class DemandSessionData(BaseModel):
    """Session data structure for demand agent."""
    current_turn: int = 1
    has_started: bool = False
    category: Optional[str] = None
    description: Optional[str] = None
    budget_min: Optional[float] = None
    budget_max: Optional[float] = None
    budget_label: Optional[str] = None
    timeline_days: Optional[int] = None
    timeline_label: Optional[str] = None
    skills: list[str] = []
    confirmed: bool = False
    order_id: Optional[int] = None


class DemandConfirmationResponse(AgentChatResponse):
    """Extended response for demand agent confirmation."""
    order_id: Optional[int] = None
    demand_summary: Optional[dict] = None


class SalesMatchResult(BaseModel):
    """OPC match result with score breakdown."""
    id: int
    name: str
    total_score: float
    skill_match_score: float
    budget_fit_score: float
    availability_score: float
    rating_score: float
    skills: dict = {}
    experience_level: str = "beginner"
    rating: float = 0.0
    total_orders: int = 0
    completed_orders: int = 0
    hourly_rate: Optional[float] = None


class PMReviewResult(BaseModel):
    """Application review result with score breakdown."""
    id: int
    opc_user_id: int
    opc_name: str
    total_score: float
    skill_match_score: float
    experience_score: float
    price_score: float
    response_time_score: float
    proposal_text: Optional[str] = None
    budget_proposed: Optional[float] = None
    timeline_proposed: Optional[int] = None
    status: str = "pending"
    skills: dict = {}
    experience_level: str = "beginner"
    rating: float = 0.0
    total_orders: int = 0
    completed_orders: int = 0


class MilestoneReviewResult(BaseModel):
    """Milestone review recommendation."""
    milestone_id: int
    title: str
    completeness_score: float
    timeliness_score: float
    quality_indicators: list[str] = []
    risks: list[str] = []
    recommendation: str  # approve, approve_with_feedback, request_changes, reject
    confidence: str  # high, medium, low
    submission_url: Optional[str] = None
    submission_notes: Optional[str] = None


class ProjectStatusResult(BaseModel):
    """Project status analysis result."""
    assignment_id: int
    order_title: str
    opc_name: str
    overall_health: str  # good, warning, critical
    progress_percentage: float
    milestone_summary: dict
    risks: list[str] = []
    recommendations: list[str] = []


class SalesChatResponse(AgentChatResponse):
    """Extended response for sales agent with match results."""
    order_details: Optional[dict] = None
    matches: list[SalesMatchResult] = []
    shortlisted_candidates: list[SalesMatchResult] = []


class PMChatResponse(AgentChatResponse):
    """Extended response for PM agent with review results."""
    mode: Optional[str] = None
    order_details: Optional[dict] = None
    ranked_applications: list[PMReviewResult] = []
    milestone: Optional[dict] = None
    evaluation: Optional[MilestoneReviewResult] = None
    assignment: Optional[dict] = None
    analysis: Optional[ProjectStatusResult] = None
