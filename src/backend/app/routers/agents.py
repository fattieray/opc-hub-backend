"""
Agents router for AI agent chat endpoints.

Provides endpoints for:
- Career agent chat
- Querying agent logs
"""
import uuid
import logging
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc, func

from app.core.database import get_db
from app.core.dependencies import get_current_user_id
from app.agents.career_agent import CareerAgent
from app.agents.demand_agent import DemandAgent
from app.agents.sales_agent import SalesAgent
from app.agents.pm_agent import PMAgent
from app.models.agent_log import AgentLog
from app.schemas.agent import (
    AgentChatRequest,
    AgentChatResponse,
    AgentLogsResponse,
    AgentLogEntry,
    SalesChatResponse,
    PMChatResponse
)

logger = logging.getLogger(__name__)
router = APIRouter()


@router.post("/career/chat", response_model=AgentChatResponse)
async def career_agent_chat(
    request: AgentChatRequest,
    current_user_id: int = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    """
    Chat with the Career Planning Agent.
    
    Routes messages to the Career Agent for processing.
    If no session_id is provided, a new one will be generated.
    
    Requires authentication.
    """
    try:
        # Generate session_id if not provided
        session_id = request.session_id or str(uuid.uuid4())
        
        # Create career agent instance
        agent = CareerAgent(db)
        
        # Process the message
        result = await agent.safe_process(
            user_id=current_user_id,
            session_id=session_id,
            message=request.message,
            context=request.context or {}
        )
        
        return AgentChatResponse(
            session_id=session_id,
            agent_type="career",
            response=result.get("response", ""),
            suggestions=result.get("suggestions", []),
            structured_data={
                "current_stage": result.get("current_stage"),
                "total_stages": result.get("total_stages"),
                "stage_name": result.get("stage_name"),
                "stage_title": result.get("stage_title"),
                "is_complete": result.get("is_complete"),
                "report": result.get("report")
            },
            error=result.get("error", False)
        )
    
    except Exception as e:
        logger.error(f"Error in career agent chat: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to process chat message"
        )


@router.get("/logs", response_model=AgentLogsResponse)
async def get_agent_logs(
    agent_type: Optional[str] = Query(None, description="Filter by agent type"),
    user_id: Optional[int] = Query(None, description="Filter by user ID"),
    session_id: Optional[str] = Query(None, description="Filter by session ID"),
    limit: int = Query(20, ge=1, le=100, description="Number of results to return"),
    offset: int = Query(0, ge=0, description="Number of results to skip"),
    current_user_id: int = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    """
    Get agent interaction logs.
    
    Returns paginated agent logs with optional filtering.
    Users can only view their own logs unless they are admin.
    
    Query Parameters:
    - agent_type: Filter by agent type (career, sales, demand, pm)
    - user_id: Filter by user ID (admin only, otherwise ignored)
    - session_id: Filter by session ID
    - limit: Number of results (1-100, default 20)
    - offset: Number of results to skip (default 0)
    
    Requires authentication.
    """
    try:
        # Build query
        query = select(AgentLog)
        
        # Apply filters
        if agent_type:
            query = query.where(AgentLog.agent_type == agent_type)
        
        # Users can only see their own logs (unless admin - TODO: implement admin check)
        effective_user_id = current_user_id
        if user_id and user_id != current_user_id:
            # TODO: Check if user is admin
            # For now, ignore user_id filter and use current user
            logger.warning(f"User {current_user_id} attempted to access logs for user {user_id}")
        
        query = query.where(AgentLog.user_id == effective_user_id)
        
        if session_id:
            query = query.where(AgentLog.session_id == session_id)
        
        # Get total count
        count_query = select(func.count()).select_from(query.subquery())
        total_result = await db.execute(count_query)
        total = total_result.scalar()
        
        # Apply pagination and ordering
        query = query.order_by(desc(AgentLog.created_at)).offset(offset).limit(limit)
        
        # Execute query
        result = await db.execute(query)
        logs = result.scalars().all()
        
        # Convert to response model
        log_entries = [
            AgentLogEntry.model_validate(log) for log in logs
        ]
        
        return AgentLogsResponse(
            total=total,
            limit=limit,
            offset=offset,
            logs=log_entries
        )
    
    except Exception as e:
        logger.error(f"Error getting agent logs: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get agent logs"
        )


@router.post("/demand/chat", response_model=AgentChatResponse)
async def demand_agent_chat(
    request: AgentChatRequest,
    current_user_id: int = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    """
    Chat with the Demand Guidance Agent to create structured requirements.
    
    Routes messages to the Demand Agent for processing.
    If no session_id is provided, a new one will be generated.
    
    The agent guides users through a 6-turn flow:
    1. Category Selection
    2. Project Description  
    3. Budget Discussion
    4. Timeline
    5. Skills Required
    6. Confirmation
    
    Requires authentication.
    """
    try:
        # Generate session_id if not provided
        session_id = request.session_id or str(uuid.uuid4())
        
        # Create demand agent instance
        agent = DemandAgent(db)
        
        # Process the message
        result = await agent.safe_process(
            user_id=current_user_id,
            session_id=session_id,
            message=request.message,
            context=request.context or {}
        )
        
        return AgentChatResponse(
            session_id=session_id,
            agent_type="demand",
            response=result.get("response", ""),
            suggestions=result.get("suggestions", []),
            structured_data={
                "current_turn": result.get("current_turn"),
                "total_turns": result.get("total_turns"),
                "turn_name": result.get("turn_name"),
                "turn_title": result.get("turn_title"),
                "is_complete": result.get("is_complete"),
                "order_id": result.get("order_id")
            },
            error=result.get("error", False)
        )
    
    except Exception as e:
        logger.error(f"Error in demand agent chat: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to process chat message"
        )


@router.post("/sales/chat", response_model=SalesChatResponse)
async def sales_agent_chat(
    request: AgentChatRequest,
    current_user_id: int = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    """
    Chat with the Sales Agent for OPC-order matching.
    
    Routes messages to the Sales Agent for processing.
    If no session_id is provided, a new one will be generated.
    
    The agent guides users through a 4-turn flow:
    1. Order ID input
    2. Matching preferences selection
    3. TOP 5 OPC candidates presentation
    4. Shortlist and final selection
    
    Requires authentication.
    """
    try:
        # Generate session_id if not provided
        session_id = request.session_id or str(uuid.uuid4())
        
        # Create sales agent instance
        agent = SalesAgent(db)
        
        # Process the message
        result = await agent.safe_process(
            user_id=current_user_id,
            session_id=session_id,
            message=request.message,
            context=request.context or {}
        )
        
        return SalesChatResponse(
            session_id=session_id,
            agent_type="sales",
            response=result.get("response", ""),
            suggestions=result.get("suggestions", []),
            structured_data={
                "current_turn": result.get("current_turn"),
                "total_turns": result.get("total_turns"),
                "turn_name": result.get("turn_name"),
                "turn_title": result.get("turn_title"),
                "is_complete": result.get("is_complete"),
                "matches": result.get("matches", []),
                "shortlisted_candidates": result.get("shortlisted_candidates", []),
                "order_id": result.get("order_id"),
                "order_details": result.get("order_details")
            },
            error=result.get("error", False),
            order_details=result.get("order_details"),
            matches=result.get("matches", []),
            shortlisted_candidates=result.get("shortlisted_candidates", [])
        )
    
    except Exception as e:
        logger.error(f"Error in sales agent chat: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to process chat message"
        )


@router.post("/pm/chat", response_model=PMChatResponse)
async def pm_agent_chat(
    request: AgentChatRequest,
    current_user_id: int = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    """
    Chat with the PM Agent for project management assistance.
    
    Routes messages to the PM Agent for processing.
    If no session_id is provided, a new one will be generated.
    
    The agent supports three modes:
    - application_review: Rank and recommend applicants for orders
    - milestone_review: Evaluate milestone submissions
    - project_status: Summarize assignment progress and flag risks
    
    Requires authentication.
    """
    try:
        # Generate session_id if not provided
        session_id = request.session_id or str(uuid.uuid4())
        
        # Create PM agent instance
        agent = PMAgent(db)
        
        # Process the message
        result = await agent.safe_process(
            user_id=current_user_id,
            session_id=session_id,
            message=request.message,
            context=request.context or {}
        )
        
        return PMChatResponse(
            session_id=session_id,
            agent_type="pm",
            response=result.get("response", ""),
            suggestions=result.get("suggestions", []),
            structured_data={
                "mode": result.get("mode"),
                "current_step": result.get("current_step"),
                "is_complete": result.get("is_complete"),
                "order_details": result.get("order_details"),
                "ranked_applications": result.get("ranked_applications", []),
                "milestone": result.get("milestone"),
                "evaluation": result.get("evaluation"),
                "assignment": result.get("assignment"),
                "analysis": result.get("analysis")
            },
            error=result.get("error", False),
            mode=result.get("mode"),
            order_details=result.get("order_details"),
            ranked_applications=result.get("ranked_applications", []),
            milestone=result.get("milestone"),
            evaluation=result.get("evaluation"),
            assignment=result.get("assignment"),
            analysis=result.get("analysis")
        )
    
    except Exception as e:
        logger.error(f"Error in PM agent chat: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to process chat message"
        )


@router.get("/logs/{log_id}", response_model=AgentLogEntry)
async def get_agent_log(
    log_id: int,
    current_user_id: int = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    """
    Get a specific agent log entry.
    
    Users can only access their own logs.
    
    Requires authentication.
    """
    try:
        result = await db.execute(
            select(AgentLog).where(AgentLog.id == log_id)
        )
        log = result.scalar_one_or_none()
        
        if not log:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Log entry not found"
            )
        
        # Check authorization
        if log.user_id != current_user_id:
            # TODO: Add admin check
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Can only access your own logs"
            )
        
        return AgentLogEntry.model_validate(log)
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting agent log: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get agent log"
        )
