"""
Assessment schemas for request/response models.

Defines Pydantic models for career assessment operations including:
- Starting assessments
- Submitting answers
- Viewing progress
- Retrieving reports
"""
from datetime import datetime
from typing import Optional, Any
from pydantic import BaseModel, ConfigDict


class AssessmentStartResponse(BaseModel):
    """Response model for starting a new assessment."""
    session_id: str
    assessment_id: int
    current_stage: int
    message: str
    suggestions: list[str]


class AssessmentChatRequest(BaseModel):
    """Request model for submitting an assessment answer."""
    session_id: str
    message: str
    context: Optional[dict] = None


class AssessmentChatResponse(BaseModel):
    """Response model for assessment chat interactions."""
    session_id: str
    response: str
    current_stage: int
    total_stages: int = 5
    stage_name: str
    stage_title: str
    suggestions: list[str] = []
    is_complete: bool = False
    report: Optional[dict] = None


class AssessmentProgressResponse(BaseModel):
    """Response model for assessment progress."""
    session_id: str
    assessment_id: int
    status: str
    current_stage: int
    total_stages: int = 5
    stage_name: str
    stage_title: str
    extracted_answers: dict
    progress_percentage: int


class AssessmentCompleteRequest(BaseModel):
    """Request model for force-completing an assessment."""
    session_id: str


class CareerOption(BaseModel):
    """Career option in assessment report."""
    title: str
    description: str
    match: int


class LearningStage(BaseModel):
    """Learning stage in recommended path."""
    name: str
    duration: str
    courses: list[str]


class RecommendedPath(BaseModel):
    """Recommended learning path."""
    title: str
    stages: list[LearningStage]


class SkillRadar(BaseModel):
    """Skill radar chart data."""
    technical: int
    creative: int
    analytical: int
    communication: int
    leadership: int


class AssessmentReport(BaseModel):
    """Complete assessment report."""
    skill_radar: SkillRadar
    positioning: str
    positioning_description: str
    match_score: float
    career_options: list[CareerOption]
    recommended_path: RecommendedPath
    summary: str


class AssessmentReportResponse(BaseModel):
    """Response model for assessment report."""
    assessment_id: int
    user_id: int
    status: str
    skill_radar: Optional[dict] = None
    positioning: Optional[str] = None
    positioning_description: Optional[str] = None
    match_score: Optional[float] = None
    recommended_path: Optional[dict] = None
    career_options: Optional[list] = None
    summary: Optional[str] = None
    completed_at: Optional[datetime] = None
    
    model_config = ConfigDict(from_attributes=True)


class AssessmentIntroResponse(BaseModel):
    """Response model for assessment introduction."""
    title: str = "职业规划评估"
    description: str = "通过5个阶段的评估，我们将为您生成个性化的职业规划报告"
    duration: str = "约5-10分钟"
    stages: list[dict] = [
        {"stage": 1, "name": "background", "title": "背景信息", "description": "了解您的职业背景"},
        {"stage": 2, "name": "skills", "title": "技能评估", "description": "评估您的数字营销技能"},
        {"stage": 3, "name": "interests", "title": "兴趣探索", "description": "了解您的工作偏好"},
        {"stage": 4, "name": "goals", "title": "目标设定", "description": "明确您的职业目标"},
        {"stage": 5, "name": "summary", "title": "总结建议", "description": "生成您的职业规划报告"}
    ]
    benefits: list[str] = [
        "了解您的技能优势和提升空间",
        "获得个性化的职业定位建议",
        "获取专属的学习路径规划",
        "发现适合您的职业发展方向"
    ]
