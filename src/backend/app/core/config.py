"""
Application configuration using Pydantic Settings.
Loads configuration from environment variables.
"""
from typing import Optional
from pydantic_settings import BaseSettings
from pydantic import Field


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""
    
    # Project info
    PROJECT_NAME: str = Field(default="OPC Hub", description="Project name")
    API_V1_STR: str = Field(default="/api/v1", description="API version 1 prefix")
    
    # Security
    SECRET_KEY: str = Field(default="change-this-secret-key-in-production", description="Secret key for JWT signing")
    ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(default=60, description="Access token expiration time in minutes")
    
    # Database
    DATABASE_URL: str = Field(
        default="sqlite+aiosqlite:///./data/opchub.db",
        description="Database connection URL (SQLite for prototype, MySQL for production)"
    )
    
    # Redis
    REDIS_URL: str = Field(default="redis://localhost:6379/0", description="Redis connection URL")
    
    # MiniMax AI
    MINIMAX_API_KEY: Optional[str] = Field(default=None, description="MiniMax API key")
    MINIMAX_GROUP_ID: Optional[str] = Field(default=None, description="MiniMax group ID")
    
    # WeChat Mini Program
    WECHAT_APP_ID: Optional[str] = Field(default=None, description="WeChat mini program app ID")
    WECHAT_APP_SECRET: Optional[str] = Field(default=None, description="WeChat mini program app secret")
    
    # OSS (Aliyun Object Storage)
    OSS_ACCESS_KEY: Optional[str] = Field(default=None, description="OSS access key")
    OSS_SECRET_KEY: Optional[str] = Field(default=None, description="OSS secret key")
    OSS_BUCKET: str = Field(default="opchub", description="OSS bucket name")
    OSS_ENDPOINT: Optional[str] = Field(default=None, description="OSS endpoint URL")
    
    # Development mode - bypass auth for prototype testing. Must be disabled in production.
    DEV_MODE: bool = Field(default=False, description="Development mode flag")
    
    # Extra CORS origins (comma-separated, for deployment-time configuration)
    EXTRA_CORS_ORIGINS: Optional[str] = Field(default=None, description="Comma-separated extra CORS origins")
    
    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"
        case_sensitive = True


# Global settings instance
settings = Settings()
