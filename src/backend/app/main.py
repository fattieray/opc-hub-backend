"""
OPC Hub API - FastAPI Application Entry Point

This module initializes the FastAPI application with all middleware,
exception handlers, and routers.
"""
from contextlib import asynccontextmanager
from typing import AsyncGenerator

from fastapi import Depends, FastAPI, HTTPException, status
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from fastapi.exceptions import RequestValidationError

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.core.database import init_db, close_db, get_db
# Import all models to ensure they are registered with Base.metadata
from app.models import (
    User, UserProfile, Course, Lesson, Enrollment, LessonProgress,
    Order, Application, Assignment, Milestone, AgentLog, Assessment,
    Notification, SearchHistory, GroupBuy, GroupBuyMember, GroupBuyVote,
    CheckIn, CheckInRule, Transaction, EscrowHold, Refund
)
from app.core.exceptions import (
    OPCHubException,
    NotFoundException,
    UnauthorizedException,
    ForbiddenException,
    ValidationException,
    ConflictException
)


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    """
    Application lifespan handler for startup and shutdown events.
    
    Handles:
    - Database initialization on startup
    - Resource cleanup on shutdown
    """
    # Startup
    await init_db()
    yield
    # Shutdown
    await close_db()


# Create FastAPI application
app = FastAPI(
    title=settings.PROJECT_NAME,
    description="OPC Hub API - Learning platform and service marketplace",
    version="1.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
    openapi_url="/openapi.json",
    lifespan=lifespan
)

# Configure CORS middleware for WeChat Mini Program
# Allow requests from WeChat Mini Program, development environments, and SAE deployment domains
allowed_origins = [
    "https://servicewechat.com",  # WeChat Mini Program
    "http://localhost",
    "http://localhost:8080",
    "http://127.0.0.1",
    "http://127.0.0.1:8080",
    "https://h5-prototype.vercel.app",  # H5 Prototype
    "http://localhost:5173",  # Vite dev server
    "http://localhost:4173",  # Vite preview
    # SAE deployment domains (static patterns for common regions)
    "https://*.cn-hangzhou.sae.run",
    "https://*.cn-shanghai.sae.run",
    "https://*.cn-beijing.sae.run",
    "https://*.cn-shenzhen.sae.run",
]

# Add extra CORS origins from environment variable
if settings.EXTRA_CORS_ORIGINS:
    extra_origins = [origin.strip() for origin in settings.EXTRA_CORS_ORIGINS.split(",") if origin.strip()]
    allowed_origins.extend(extra_origins)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_origin_regex=r"https://.*\.sae\.run",  # Match any SAE subdomain
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["*"],
    max_age=600,  # Cache preflight requests for 10 minutes
)


# Exception handlers
@app.exception_handler(HTTPException)
async def http_exception_handler(request, exc: HTTPException) -> JSONResponse:
    """
    Handle HTTP exceptions with consistent response format.
    
    Args:
        request: The incoming request
        exc: The HTTP exception
        
    Returns:
        JSONResponse: Standardized error response
    """
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "success": False,
            "error": {
                "code": exc.status_code,
                "message": exc.detail
            }
        }
    )


@app.exception_handler(RequestValidationError)
async def validation_exception_handler(request, exc: RequestValidationError) -> JSONResponse:
    """
    Handle request validation errors with detailed error messages.
    
    Args:
        request: The incoming request
        exc: The validation exception
        
    Returns:
        JSONResponse: Standardized error response with validation details
    """
    errors = []
    for error in exc.errors():
        errors.append({
            "field": ".".join(str(loc) for loc in error["loc"]),
            "message": error["msg"],
            "type": error["type"]
        })
    
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "success": False,
            "error": {
                "code": 422,
                "message": "Validation error",
                "details": errors
            }
        }
    )


@app.exception_handler(Exception)
async def generic_exception_handler(request, exc: Exception) -> JSONResponse:
    """
    Handle all unhandled exceptions with a generic error response.
    
    Args:
        request: The incoming request
        exc: The exception
        
    Returns:
        JSONResponse: Generic error response (hides internal details in production)
    """
    # Log the exception for debugging
    import logging
    logging.exception("Unhandled exception occurred")
    
    return JSONResponse(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        content={
            "success": False,
            "error": {
                "code": 500,
                "message": "Internal server error"
            }
        }
    )


# Custom exception handlers
@app.exception_handler(NotFoundException)
async def not_found_exception_handler(request, exc: NotFoundException) -> JSONResponse:
    """Handle NotFoundException with 404 status."""
    return JSONResponse(
        status_code=status.HTTP_404_NOT_FOUND,
        content={
            "success": False,
            "error": {
                "code": exc.code or "NOT_FOUND",
                "message": exc.message
            }
        }
    )


@app.exception_handler(UnauthorizedException)
async def unauthorized_exception_handler(request, exc: UnauthorizedException) -> JSONResponse:
    """Handle UnauthorizedException with 401 status."""
    return JSONResponse(
        status_code=status.HTTP_401_UNAUTHORIZED,
        content={
            "success": False,
            "error": {
                "code": exc.code or "UNAUTHORIZED",
                "message": exc.message
            }
        },
        headers={"WWW-Authenticate": "Bearer"}
    )


@app.exception_handler(ForbiddenException)
async def forbidden_exception_handler(request, exc: ForbiddenException) -> JSONResponse:
    """Handle ForbiddenException with 403 status."""
    return JSONResponse(
        status_code=status.HTTP_403_FORBIDDEN,
        content={
            "success": False,
            "error": {
                "code": exc.code or "FORBIDDEN",
                "message": exc.message
            }
        }
    )


@app.exception_handler(ValidationException)
async def custom_validation_exception_handler(request, exc: ValidationException) -> JSONResponse:
    """Handle ValidationException with 422 status."""
    return JSONResponse(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        content={
            "success": False,
            "error": {
                "code": exc.code or "VALIDATION_ERROR",
                "message": exc.message
            }
        }
    )


@app.exception_handler(ConflictException)
async def conflict_exception_handler(request, exc: ConflictException) -> JSONResponse:
    """Handle ConflictException with 409 status."""
    return JSONResponse(
        status_code=status.HTTP_409_CONFLICT,
        content={
            "success": False,
            "error": {
                "code": exc.code or "CONFLICT",
                "message": exc.message
            }
        }
    )


@app.exception_handler(OPCHubException)
async def opc_hub_exception_handler(request, exc: OPCHubException) -> JSONResponse:
    """Handle generic OPCHubException with 400 status."""
    return JSONResponse(
        status_code=status.HTTP_400_BAD_REQUEST,
        content={
            "success": False,
            "error": {
                "code": exc.code or "ERROR",
                "message": exc.message
            }
        }
    )


# Health check endpoint for SAE/load balancer
@app.get("/health")
async def health_check():
    """Health check endpoint for SAE/load balancer."""
    return {"status": "ok"}


# Import routers
from app.routers import auth, users, assessment, agents, orders, applications, assignments, milestones, courses, enrollments, lessons, feed, search, notifications, admin, group_buys, payments, checkins

# API version prefix
API_V1_PREFIX = settings.API_V1_STR

# Include routers
app.include_router(auth.router, prefix=f"{API_V1_PREFIX}/auth", tags=["auth"])
app.include_router(users.router, prefix=f"{API_V1_PREFIX}/users", tags=["users"])
app.include_router(assessment.router, prefix=f"{API_V1_PREFIX}/assessment", tags=["assessment"])
app.include_router(agents.router, prefix=f"{API_V1_PREFIX}/agents", tags=["agents"])
app.include_router(orders.router, prefix=f"{API_V1_PREFIX}/orders", tags=["orders"])
app.include_router(applications.router, prefix=f"{API_V1_PREFIX}/applications", tags=["applications"])
app.include_router(assignments.router, prefix=f"{API_V1_PREFIX}/assignments", tags=["assignments"])
app.include_router(milestones.router, prefix=f"{API_V1_PREFIX}/milestones", tags=["milestones"])
app.include_router(courses.router, prefix=f"{API_V1_PREFIX}/courses", tags=["courses"])
app.include_router(enrollments.router, prefix=f"{API_V1_PREFIX}/enrollments", tags=["enrollments"])
app.include_router(lessons.router, prefix=f"{API_V1_PREFIX}/lessons", tags=["lessons"])
app.include_router(feed.router, prefix=f"{API_V1_PREFIX}/feed", tags=["feed"])
app.include_router(search.router, prefix=f"{API_V1_PREFIX}/search", tags=["search"])
app.include_router(notifications.router, prefix=f"{API_V1_PREFIX}/notifications", tags=["notifications"])
app.include_router(admin.router, prefix=f"{API_V1_PREFIX}/admin", tags=["admin"])
app.include_router(group_buys.router, prefix=f"{API_V1_PREFIX}/group-buys", tags=["group-buys"])
app.include_router(payments.router, prefix=API_V1_PREFIX, tags=["payments"])
app.include_router(checkins.router, prefix=f"{API_V1_PREFIX}/checkins", tags=["checkins"])


@app.get("/", tags=["root"])
async def root() -> dict:
    """
    Root endpoint returning API information.
    
    Returns:
        dict: API name, version, and status
    """
    return {
        "name": "OPC Hub API",
        "version": "1.0.0",
        "status": "running"
    }





@app.post(f"{API_V1_PREFIX}/admin/seed", tags=["admin"])
async def seed_database(db: AsyncSession = Depends(get_db)):
    """
    Seed database with sample data (development only).
    
    Args:
        db: Database session
        
    Returns:
        dict: Seed result
    """
    from app.services.seed_data import seed_courses
    result = await seed_courses(db)
    return {"message": "Seed data loaded", "details": result}


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
        log_level="info"
    )
