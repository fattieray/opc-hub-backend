"""
Assignment and Milestone schemas for request/response models.
"""
from datetime import date, datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict


class AssignmentCreate(BaseModel):
    """Request model for creating an assignment."""
    order_id: int
    opc_user_id: int
    agreed_budget: Optional[float] = None
    agreed_timeline_days: Optional[int] = None


class AssignmentResponse(BaseModel):
    """Response model for assignment details."""
    id: int
    order_id: int
    opc_user_id: int
    opc_name: Optional[str] = None
    agreed_budget: Optional[float] = None
    agreed_timeline_days: Optional[int] = None
    status: str
    start_date: Optional[date] = None
    deadline_date: Optional[date] = None
    completed_at: Optional[datetime] = None
    milestones: list["MilestoneResponse"] = []
    
    model_config = ConfigDict(from_attributes=True)


class AssignmentStatusUpdate(BaseModel):
    """Request model for updating assignment status."""
    status: str  # active, completed, disputed, cancelled


class MilestoneCreate(BaseModel):
    """Request model for creating a milestone."""
    title: str
    requirements: Optional[str] = None
    due_date: Optional[date] = None


class MilestoneResponse(BaseModel):
    """Response model for milestone details."""
    id: int
    assignment_id: int
    sequence_number: int
    title: str
    requirements: Optional[str] = None
    due_date: Optional[date] = None
    status: str
    submitted_at: Optional[datetime] = None
    approved_at: Optional[datetime] = None
    reviewer_feedback: Optional[str] = None
    
    model_config = ConfigDict(from_attributes=True)


class MilestoneSubmission(BaseModel):
    """Request model for submitting milestone delivery."""
    submission_url: Optional[str] = None
    submission_notes: Optional[str] = None


class MilestoneReview(BaseModel):
    """Request model for reviewing milestone submission."""
    status: str  # approved, rejected
    reviewer_feedback: Optional[str] = None


# Rebuild model to resolve forward references
AssignmentResponse.model_rebuild()
