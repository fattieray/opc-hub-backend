"""
Database configuration and session management.
Provides async SQLAlchemy engine and session factory.
Supports both SQLite (for prototype/development) and MySQL (for production).
"""
from typing import AsyncGenerator
from sqlalchemy import BigInteger
from sqlalchemy.ext.asyncio import AsyncSession, create_async_engine, async_sessionmaker
from sqlalchemy.pool import NullPool, StaticPool

from app.core.config import settings
from app.models.base import Base


# Detect database type from DATABASE_URL
DATABASE_URL = settings.DATABASE_URL
is_sqlite = 'sqlite' in DATABASE_URL.lower()

# Create async engine with appropriate configuration
if is_sqlite:
    # SQLite requires StaticPool for async and check_same_thread=False
    engine = create_async_engine(
        DATABASE_URL,
        echo=False,
        poolclass=StaticPool,
        connect_args={"check_same_thread": False},
        future=True
    )
else:
    # MySQL uses NullPool for async connection management
    engine = create_async_engine(
        DATABASE_URL,
        echo=False,
        poolclass=NullPool,
        future=True
    )

# SQLite-specific fixes
if is_sqlite:
    # SQLite only auto-increments with exact 'INTEGER' type, not 'BIGINT'
    # Override BigInteger compilation for SQLite dialect to fix auto-increment
    from sqlalchemy.ext.compiler import compiles
    
    @compiles(BigInteger, "sqlite")
    def compile_big_int_sqlite(type_, compiler, **kw):
        return "INTEGER"

# Create async session factory
AsyncSessionLocal = async_sessionmaker(
    engine,
    class_=AsyncSession,
    expire_on_commit=False,
    autocommit=False,
    autoflush=False
)


async def get_db() -> AsyncGenerator[AsyncSession, None]:
    """
    Dependency that provides a database session.
    
    Yields:
        AsyncSession: Database session
    """
    async with AsyncSessionLocal() as session:
        try:
            yield session
            await session.commit()
        except Exception:
            await session.rollback()
            raise
        finally:
            await session.close()


async def init_db() -> None:
    """
    Initialize database by creating all tables.
    Should be called on application startup.
    """
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)


async def close_db() -> None:
    """
    Close database connections.
    Should be called on application shutdown.
    """
    await engine.dispose()
