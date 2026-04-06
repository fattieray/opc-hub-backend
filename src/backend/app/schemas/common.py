"""
Common response schemas for API endpoints.
"""
from typing import Optional, Any
from pydantic import BaseModel


class SuccessResponse(BaseModel):
    """Standard success response."""
    message: str = "Success"


class PaginatedResponse(BaseModel):
    """Paginated list response."""
    items: list
    total: int
    page: int
    page_size: int
    total_pages: int


class ErrorResponse(BaseModel):
    """Standard error response."""
    detail: str
    code: Optional[str] = None


class DataResponse(BaseModel):
    """Response with data payload."""
    success: bool = True
    data: Any
    message: Optional[str] = None
