"""
Custom exception classes for OPC Hub.
Provides standardized exception handling across the application.
"""
from fastapi import HTTPException, status


class OPCHubException(Exception):
    """Base exception for OPC Hub application."""
    
    def __init__(self, message: str = "An error occurred", code: str = None):
        self.message = message
        self.code = code
        super().__init__(self.message)


class NotFoundException(OPCHubException):
    """Exception raised when a resource is not found."""
    
    def __init__(self, message: str = "Resource not found", code: str = "NOT_FOUND"):
        super().__init__(message, code)


class UnauthorizedException(OPCHubException):
    """Exception raised when authentication fails."""
    
    def __init__(self, message: str = "Authentication required", code: str = "UNAUTHORIZED"):
        super().__init__(message, code)


class ForbiddenException(OPCHubException):
    """Exception raised when user doesn't have permission."""
    
    def __init__(self, message: str = "Permission denied", code: str = "FORBIDDEN"):
        super().__init__(message, code)


class ValidationException(OPCHubException):
    """Exception raised when validation fails."""
    
    def __init__(self, message: str = "Validation error", code: str = "VALIDATION_ERROR"):
        super().__init__(message, code)


class ConflictException(OPCHubException):
    """Exception raised when there's a conflict (e.g., duplicate entry)."""
    
    def __init__(self, message: str = "Resource conflict", code: str = "CONFLICT"):
        super().__init__(message, code)


def raise_not_found(detail: str = "Resource not found"):
    """Raise HTTP 404 exception."""
    raise HTTPException(
        status_code=status.HTTP_404_NOT_FOUND,
        detail=detail
    )


def raise_unauthorized(detail: str = "Authentication required"):
    """Raise HTTP 401 exception."""
    raise HTTPException(
        status_code=status.HTTP_401_UNAUTHORIZED,
        detail=detail,
        headers={"WWW-Authenticate": "Bearer"},
    )


def raise_forbidden(detail: str = "Permission denied"):
    """Raise HTTP 403 exception."""
    raise HTTPException(
        status_code=status.HTTP_403_FORBIDDEN,
        detail=detail
    )


def raise_validation(detail: str = "Validation error"):
    """Raise HTTP 422 exception."""
    raise HTTPException(
        status_code=status.HTTP_422_UNPROCESSABLE_ENTITY,
        detail=detail
    )


def raise_conflict(detail: str = "Resource conflict"):
    """Raise HTTP 409 exception."""
    raise HTTPException(
        status_code=status.HTTP_409_CONFLICT,
        detail=detail
    )
