"""
Group buy schemas for request/response models.
"""
from datetime import datetime
from typing import Optional
from pydantic import BaseModel, ConfigDict


class PriceTier(BaseModel):
    """Price tier definition for group buys."""
    count: int
    price: float


class GroupBuyCreate(BaseModel):
    """Request model for creating a new group buy."""
    title: str
    description: Optional[str] = None
    category: str
    target_members: int
    price_tiers: list[PriceTier]
    deadline: datetime
    skills_required: list[str]


class LeaderInfo(BaseModel):
    """Leader user info for group buy responses."""
    id: int
    nickname: Optional[str] = None
    avatar: Optional[str] = None


class GroupBuyResponse(BaseModel):
    """Response model for group buy list items."""
    id: int
    leader_id: int
    title: str
    description: Optional[str] = None
    category: str
    target_members: int
    current_members: int
    price_tiers: Optional[list[dict]] = None
    status: str
    deadline: datetime
    skills_required: Optional[list[str]] = None
    order_id: Optional[int] = None
    leader: Optional[LeaderInfo] = None
    created_at: datetime
    updated_at: Optional[datetime] = None
    
    model_config = ConfigDict(from_attributes=True)


class GroupBuyListResponse(BaseModel):
    """Paginated list response for group buys."""
    items: list[GroupBuyResponse]
    total: int
    page: int
    page_size: int


class GroupBuyMemberResponse(BaseModel):
    """Response model for group buy member."""
    user_id: int
    nickname: Optional[str] = None
    avatar: Optional[str] = None
    role: str
    joined_at: datetime
    
    model_config = ConfigDict(from_attributes=True)


class GroupBuyJoinRequest(BaseModel):
    """Request model for joining a group buy (empty, just needs auth)."""
    pass


class GroupBuyVoteRequest(BaseModel):
    """Request model for voting on an application."""
    application_id: int
    vote: str  # approve or reject


class GroupBuyVoteResult(BaseModel):
    """Vote result tally for an application."""
    application_id: int
    approve_count: int
    reject_count: int
    total_votes: int


class GroupBuyDetailResponse(GroupBuyResponse):
    """Response model for detailed group buy view."""
    members: list[GroupBuyMemberResponse] = []
    vote_results: Optional[list[GroupBuyVoteResult]] = None
    
    model_config = ConfigDict(from_attributes=True)
