"""
Pydantic schemas for request/response models.
"""
from app.schemas.auth import (
    WeChatLoginRequest,
    PhoneLoginRequest,
    TokenResponse,
    UserResponse,
    RegisterRequest,
    LogoutRequest
)
from app.schemas.user import (
    UserProfileResponse,
    UserProfileUpdate,
    UserUpdate,
    RoleUpdateRequest,
    SkillsUpdateRequest,
    UserWithProfileResponse,
    SkillsResponse
)
from app.schemas.common import (
    SuccessResponse,
    PaginatedResponse,
    ErrorResponse,
    DataResponse
)
from app.schemas.assessment import (
    AssessmentStartResponse,
    AssessmentChatRequest,
    AssessmentChatResponse,
    AssessmentProgressResponse,
    AssessmentReportResponse,
    AssessmentIntroResponse
)
from app.schemas.agent import (
    AgentChatRequest,
    AgentChatResponse,
    AgentLogsResponse,
    AgentLogEntry
)
from app.schemas.order import (
    OrderCreate,
    OrderUpdate,
    OrderListItem,
    OrderDetail,
    OrderFilter
)
from app.schemas.application import (
    ApplicationCreate,
    ApplicationResponse,
    ApplicationStatusUpdate,
    ApplicationWithOrderResponse
)
from app.schemas.assignment import (
    AssignmentCreate,
    AssignmentResponse,
    AssignmentStatusUpdate,
    MilestoneCreate,
    MilestoneResponse,
    MilestoneSubmission,
    MilestoneReview
)
from app.schemas.notification import (
    NotificationType,
    NotificationResponse,
    NotificationListResponse,
    NotificationSubscribeRequest,
    NotificationMarkReadResponse,
    NotificationDeleteResponse,
    UnreadCountResponse
)

__all__ = [
    # Auth schemas
    "WeChatLoginRequest",
    "PhoneLoginRequest",
    "TokenResponse",
    "UserResponse",
    "RegisterRequest",
    "LogoutRequest",
    # User schemas
    "UserProfileResponse",
    "UserProfileUpdate",
    "UserUpdate",
    "RoleUpdateRequest",
    "SkillsUpdateRequest",
    "UserWithProfileResponse",
    "SkillsResponse",
    # Assessment schemas
    "AssessmentStartResponse",
    "AssessmentChatRequest",
    "AssessmentChatResponse",
    "AssessmentProgressResponse",
    "AssessmentReportResponse",
    "AssessmentIntroResponse",
    # Agent schemas
    "AgentChatRequest",
    "AgentChatResponse",
    "AgentLogsResponse",
    "AgentLogEntry",
    # Order schemas
    "OrderCreate",
    "OrderUpdate",
    "OrderListItem",
    "OrderDetail",
    "OrderFilter",
    # Application schemas
    "ApplicationCreate",
    "ApplicationResponse",
    "ApplicationStatusUpdate",
    "ApplicationWithOrderResponse",
    # Assignment schemas
    "AssignmentCreate",
    "AssignmentResponse",
    "AssignmentStatusUpdate",
    "MilestoneCreate",
    "MilestoneResponse",
    "MilestoneSubmission",
    "MilestoneReview",
    # Notification schemas
    "NotificationType",
    "NotificationResponse",
    "NotificationListResponse",
    "NotificationSubscribeRequest",
    "NotificationMarkReadResponse",
    "NotificationDeleteResponse",
    "UnreadCountResponse",
    # Common schemas
    "SuccessResponse",
    "PaginatedResponse",
    "ErrorResponse",
    "DataResponse"
]
