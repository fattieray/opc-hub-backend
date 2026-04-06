"""
Order schemas for request/response models.
"""
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict


class OrderCreate(BaseModel):
    """Request model for creating a new order."""
    title: str
    description: Optional[str] = None
    category: Optional[str] = None
    subcategory: Optional[str] = None
    budget_min: Optional[float] = None
    budget_max: Optional[float] = None
    timeline_days: Optional[int] = None
    skills_required: Optional[list[str]] = None
    deliverables: Optional[list[str]] = None
    difficulty_level: Optional[str] = None
    deadline: Optional[datetime] = None


class OrderUpdate(BaseModel):
    """Request model for updating an order."""
    title: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    budget_min: Optional[float] = None
    budget_max: Optional[float] = None
    timeline_days: Optional[int] = None
    skills_required: Optional[list[str]] = None
    deliverables: Optional[list[str]] = None
    status: Optional[str] = None


class OrderListItem(BaseModel):
    """Response model for order list items."""
    id: int
    enterprise_id: int
    enterprise_name: Optional[str] = None
    enterprise_avatar: Optional[str] = None
    title: str
    description: Optional[str] = None
    category: Optional[str] = None
    budget_min: Optional[float] = None
    budget_max: Optional[float] = None
    timeline_days: Optional[int] = None
    skills_required: Optional[list] = None
    status: str
    posted_at: Optional[datetime] = None
    deadline: Optional[datetime] = None
    application_count: int = 0
    created_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


class OrderDetail(OrderListItem):
    """Response model for detailed order view."""
    subcategory: Optional[str] = None
    deliverables: Optional[list] = None
    difficulty_level: Optional[str] = None
    has_applied: bool = False  # Whether current user has applied
    assignment: Optional["AssignmentResponse"] = None
    
    model_config = ConfigDict(from_attributes=True)


class OrderFilter(BaseModel):
    """Filter model for order list queries."""
    category: Optional[str] = None
    budget_min: Optional[float] = None
    budget_max: Optional[float] = None
    skills: Optional[list[str]] = None
    status: Optional[str] = None
    sort_by: str = "newest"  # newest, budget_high, deadline_soon
    page: int = 1
    page_size: int = 20


# Import here to avoid circular imports
from app.schemas.assignment import AssignmentResponse

# Rebuild model to resolve forward references
OrderDetail.model_rebuild()
