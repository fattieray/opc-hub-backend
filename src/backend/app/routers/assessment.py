"""
Assessment router for career assessment endpoints.

Provides endpoints for:
- Getting assessment introduction
- Starting new assessments
- Submitting answers
- Checking progress
- Force-completing assessments
- Retrieving reports
"""
import uuid
import logging
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc

from app.core.database import get_db
from app.core.dependencies import get_current_user_id
from app.agents.career_agent import CareerAgent
from app.models.assessment import Assessment
from app.schemas.assessment import (
    AssessmentStartResponse,
    AssessmentChatRequest,
    AssessmentChatResponse,
    AssessmentProgressResponse,
    AssessmentReportResponse,
    AssessmentIntroResponse
)
from app.schemas.common import SuccessResponse

logger = logging.getLogger(__name__)
router = APIRouter()


@router.get("/intro", response_model=AssessmentIntroResponse)
async def get_assessment_intro():
    """
    Get assessment introduction data.
    
    Returns information about what to expect from the assessment,
    including stages, duration, and benefits.
    
    No authentication required.
    """
    return AssessmentIntroResponse()


@router.post("/start", response_model=AssessmentStartResponse)
async def start_assessment(
    current_user_id: int = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    """
    Start a new career assessment session.
    
    Creates a new assessment for the authenticated user and returns
    the first question from Stage 1.
    
    Requires authentication.
    """
    try:
        # Generate unique session ID
        session_id = str(uuid.uuid4())
        
        # Create career agent instance
        agent = CareerAgent(db)
        
        # Initialize assessment by calling process with empty message
        result = await agent.process(
            user_id=current_user_id,
            session_id=session_id,
            message="start",
            context={}
        )
        
        # Get the created assessment
        assessment_result = await db.execute(
            select(Assessment).where(
                Assessment.user_id == current_user_id,
                Assessment.session_id == session_id
            )
        )
        assessment = assessment_result.scalar_one()
        
        return AssessmentStartResponse(
            session_id=session_id,
            assessment_id=assessment.id,
            current_stage=1,
            message=result.get("response", ""),
            suggestions=result.get("suggestions", [])
        )
    
    except Exception as e:
        logger.error(f"Error starting assessment: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to start assessment"
        )


@router.post("/answer", response_model=AssessmentChatResponse)
async def submit_answer(
    request: AssessmentChatRequest,
    current_user_id: int = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    """
    Submit an answer to the current assessment question.
    
    Processes the user's answer and returns the next question
    or the final report if all stages are complete.
    
    Requires authentication.
    """
    try:
        # Create career agent instance
        agent = CareerAgent(db)
        
        # Process the answer
        result = await agent.safe_process(
            user_id=current_user_id,
            session_id=request.session_id,
            message=request.message,
            context=request.context or {}
        )
        
        return AssessmentChatResponse(
            session_id=request.session_id,
            response=result.get("response", ""),
            current_stage=result.get("current_stage", 1),
            total_stages=result.get("total_stages", 5),
            stage_name=result.get("stage_name", ""),
            stage_title=result.get("stage_title", ""),
            suggestions=result.get("suggestions", []),
            is_complete=result.get("is_complete", False),
            report=result.get("report")
        )
    
    except Exception as e:
        logger.error(f"Error processing assessment answer: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to process answer"
        )


@router.get("/{session_id}/progress", response_model=AssessmentProgressResponse)
async def get_assessment_progress(
    session_id: str,
    current_user_id: int = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    """
    Get current assessment progress.
    
    Returns the current stage, extracted answers so far,
    and progress percentage.
    
    Requires authentication.
    """
    try:
        # Get assessment
        result = await db.execute(
            select(Assessment).where(
                Assessment.user_id == current_user_id,
                Assessment.session_id == session_id
            )
        )
        assessment = result.scalar_one_or_none()
        
        if not assessment:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Assessment not found"
            )
        
        # Calculate progress percentage
        total_stages = 5
        current_stage = assessment.current_stage
        
        # Count answered questions in current stage
        stage_questions_answered = 0
        total_questions_in_stage = 0
        
        if assessment.extracted_answers:
            stage_answers = assessment.extracted_answers.get(str(current_stage), {})
            if not stage_answers:
                stage_answers = assessment.extracted_answers.get(current_stage, {})
            stage_questions_answered = len(stage_answers)
        
        # Get stage info from agent
        agent = CareerAgent(db)
        stage_config = agent.STAGES.get(current_stage, {})
        total_questions_in_stage = len(stage_config.get("questions", []))
        
        # Calculate progress
        if assessment.status == "completed":
            progress_percentage = 100
        else:
            # Previous stages are 100% complete
            previous_progress = (current_stage - 1) * 20
            # Current stage progress
            if total_questions_in_stage > 0:
                current_progress = (stage_questions_answered / total_questions_in_stage) * 20
            else:
                current_progress = 0
            progress_percentage = int(previous_progress + current_progress)
        
        return AssessmentProgressResponse(
            session_id=session_id,
            assessment_id=assessment.id,
            status=assessment.status,
            current_stage=current_stage,
            total_stages=total_stages,
            stage_name=stage_config.get("name", ""),
            stage_title=stage_config.get("title", ""),
            extracted_answers=assessment.extracted_answers or {},
            progress_percentage=progress_percentage
        )
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting assessment progress: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get assessment progress"
        )


@router.post("/{session_id}/complete", response_model=AssessmentChatResponse)
async def force_complete_assessment(
    session_id: str,
    current_user_id: int = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    """
    Force-complete an assessment.
    
    Generates a report with available data even if not all
    stages are complete. Useful when user wants to skip ahead.
    
    Requires authentication.
    """
    try:
        # Create career agent instance
        agent = CareerAgent(db)
        
        # Process with force_complete flag
        result = await agent.safe_process(
            user_id=current_user_id,
            session_id=session_id,
            message="force_complete",
            context={"force_complete": True}
        )
        
        return AssessmentChatResponse(
            session_id=session_id,
            response=result.get("response", ""),
            current_stage=result.get("current_stage", 5),
            total_stages=result.get("total_stages", 5),
            stage_name=result.get("stage_name", "summary"),
            stage_title=result.get("stage_title", "总结建议"),
            suggestions=result.get("suggestions", []),
            is_complete=result.get("is_complete", True),
            report=result.get("report")
        )
    
    except Exception as e:
        logger.error(f"Error force-completing assessment: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to complete assessment"
        )


@router.get("/report/{user_id}", response_model=AssessmentReportResponse)
async def get_assessment_report(
    user_id: int,
    current_user_id: int = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    """
    Get the most recent completed assessment report for a user.
    
    Users can only access their own reports unless they are admin.
    
    Requires authentication.
    """
    try:
        # Check authorization (users can only access their own reports)
        if current_user_id != user_id:
            # TODO: Add admin check here when roles are implemented
            raise HTTPException(
                status_code=status.HTTP_403_FORBIDDEN,
                detail="Can only access your own assessment reports"
            )
        
        # Get most recent completed assessment
        result = await db.execute(
            select(Assessment).where(
                Assessment.user_id == user_id,
                Assessment.status == "completed"
            ).order_by(desc(Assessment.completed_at))
        )
        assessment = result.scalar_one_or_none()
        
        if not assessment:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="No completed assessment found"
            )
        
        return AssessmentReportResponse(
            assessment_id=assessment.id,
            user_id=assessment.user_id,
            status=assessment.status,
            skill_radar=assessment.results.get("skill_radar") if assessment.results else None,
            positioning=assessment.results.get("positioning") if assessment.results else None,
            positioning_description=assessment.results.get("positioning_description") if assessment.results else None,
            match_score=assessment.results.get("match_score") if assessment.results else None,
            recommended_path=assessment.results.get("recommended_path") if assessment.results else None,
            career_options=assessment.results.get("career_options") if assessment.results else None,
            summary=assessment.results.get("summary") if assessment.results else None,
            completed_at=assessment.completed_at
        )
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting assessment report: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get assessment report"
        )


@router.get("/report/by-session/{session_id}", response_model=AssessmentReportResponse)
async def get_assessment_report_by_session(
    session_id: str,
    current_user_id: int = Depends(get_current_user_id),
    db: AsyncSession = Depends(get_db)
):
    """
    Get assessment report by session ID.
    
    Useful for retrieving a specific assessment report.
    
    Requires authentication.
    """
    try:
        # Get assessment
        result = await db.execute(
            select(Assessment).where(
                Assessment.user_id == current_user_id,
                Assessment.session_id == session_id
            )
        )
        assessment = result.scalar_one_or_none()
        
        if not assessment:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail="Assessment not found"
            )
        
        return AssessmentReportResponse(
            assessment_id=assessment.id,
            user_id=assessment.user_id,
            status=assessment.status,
            skill_radar=assessment.results.get("skill_radar") if assessment.results else None,
            positioning=assessment.results.get("positioning") if assessment.results else None,
            positioning_description=assessment.results.get("positioning_description") if assessment.results else None,
            match_score=assessment.results.get("match_score") if assessment.results else None,
            recommended_path=assessment.results.get("recommended_path") if assessment.results else None,
            career_options=assessment.results.get("career_options") if assessment.results else None,
            summary=assessment.results.get("summary") if assessment.results else None,
            completed_at=assessment.completed_at
        )
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error getting assessment report: {e}")
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail="Failed to get assessment report"
        )
