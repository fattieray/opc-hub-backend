"""
Application schemas for request/response models.
"""
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict


class ApplicationCreate(BaseModel):
    """Request model for creating an application."""
    proposal_text: Optional[str] = None
    timeline_proposed: Optional[int] = None
    budget_proposed: Optional[float] = None
    experience_refs: Optional[list] = None


class ApplicationResponse(BaseModel):
    """Response model for application details."""
    id: int
    order_id: int
    opc_user_id: int
    opc_name: Optional[str] = None
    opc_avatar: Optional[str] = None
    opc_rating: Optional[float] = None
    opc_skills: Optional[dict] = None
    proposal_text: Optional[str] = None
    timeline_proposed: Optional[int] = None
    budget_proposed: Optional[float] = None
    status: str
    match_score: Optional[float] = None
    applied_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


class ApplicationStatusUpdate(BaseModel):
    """Request model for updating application status."""
    status: str  # accepted, rejected


class ApplicationWithOrderResponse(ApplicationResponse):
    """Response model for application with order details."""
    order_title: Optional[str] = None
    order_status: Optional[str] = None
    enterprise_name: Optional[str] = None
