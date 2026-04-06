"""
Context Bus for shared data aggregation across agents.

Provides a centralized way for agents to access:
- User assessment data (from Career Agent)
- Demand/order data (from Demand Agent)
- Historical performance data
- Cross-agent session state

Used by Sales Agent to enrich matching with user profile data.
Used by PM Agent to enrich reviews with historical performance.
"""
from typing import Any, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, desc, func
from datetime import datetime, timedelta

from app.models.agent_log import AgentLog
from app.models.assessment import Assessment
from app.models.user_profile import UserProfile
from app.models.order import Order
from app.models.application import Application
from app.models.assignment import Assignment, Milestone
from app.models.user import User


class SharedContext:
    """
    Shared context aggregator for cross-agent data access.
    
    This class provides methods to pull data from various sources
    to enrich agent decision-making with historical and related data.
    """
    
    def __init__(self, db: AsyncSession):
        self.db = db
    
    async def get_user_assessment_data(self, user_id: int) -> Optional[dict]:
        """
        Get career assessment data for a user from Career Agent.
        
        Args:
            user_id: The user ID
            
        Returns:
            dict: Assessment results including skill_radar, positioning, etc.
        """
        # Get latest completed assessment
        result = await self.db.execute(
            select(Assessment).where(
                Assessment.user_id == user_id,
                Assessment.status == "completed"
            ).order_by(desc(Assessment.completed_at))
        )
        assessment = result.scalar_one_or_none()
        
        if assessment and assessment.results:
            return {
                "skill_radar": assessment.results.get("skill_radar", {}),
                "positioning": assessment.results.get("positioning", ""),
                "positioning_description": assessment.results.get("positioning_description", ""),
                "match_score": assessment.results.get("match_score", 0),
                "career_options": assessment.results.get("career_options", []),
                "recommended_path": assessment.results.get("recommended_path", {}),
                "completed_at": assessment.completed_at.isoformat() if assessment.completed_at else None
            }
        
        # Fallback to user profile
        result = await self.db.execute(
            select(UserProfile).where(UserProfile.user_id == user_id)
        )
        profile = result.scalar_one_or_none()
        
        if profile and profile.assessment_results:
            return {
                "skill_radar": profile.assessment_results.get("skill_radar", {}),
                "positioning": profile.assessment_results.get("positioning", ""),
                "positioning_description": profile.assessment_results.get("positioning_description", ""),
                "match_score": profile.assessment_results.get("match_score", 0),
                "from_profile": True
            }
        
        return None
    
    async def get_user_skills(self, user_id: int) -> dict:
        """
        Get user skills from profile.
        
        Args:
            user_id: The user ID
            
        Returns:
            dict: Skills dictionary with proficiency scores
        """
        result = await self.db.execute(
            select(UserProfile).where(UserProfile.user_id == user_id)
        )
        profile = result.scalar_one_or_none()
        
        if profile and profile.skills:
            return profile.skills
        
        # Try assessment data
        assessment_data = await self.get_user_assessment_data(user_id)
        if assessment_data and assessment_data.get("skill_radar"):
            return assessment_data["skill_radar"]
        
        return {}
    
    async def get_user_performance_metrics(self, user_id: int) -> dict:
        """
        Get historical performance metrics for an OPC user.
        
        Args:
            user_id: The OPC user ID
            
        Returns:
            dict: Performance metrics including ratings, completion rates
        """
        result = await self.db.execute(
            select(UserProfile).where(UserProfile.user_id == user_id)
        )
        profile = result.scalar_one_or_none()
        
        metrics = {
            "rating": 0.0,
            "total_orders": 0,
            "completed_orders": 0,
            "completion_rate": 0.0,
            "experience_level": "beginner"
        }
        
        if profile:
            metrics["rating"] = float(profile.rating) if profile.rating else 0.0
            metrics["total_orders"] = profile.total_orders
            metrics["completed_orders"] = profile.completed_orders
            metrics["experience_level"] = profile.experience_level
            
            if profile.total_orders > 0:
                metrics["completion_rate"] = profile.completed_orders / profile.total_orders
        
        # Get assignment statistics
        result = await self.db.execute(
            select(
                func.count(Assignment.id).label("total_assignments"),
                func.count(
                    func.case(
                        (Assignment.status == "completed", 1)
                    )
                ).label("completed_assignments"),
                func.avg(
                    func.case(
                        (Assignment.status == "completed", 1),
                        else_=0
                    )
                ).label("avg_success_rate")
            ).where(Assignment.opc_user_id == user_id)
        )
        stats = result.one_or_none()
        
        if stats:
            metrics["total_assignments"] = stats.total_assignments or 0
            metrics["completed_assignments"] = stats.completed_assignments or 0
            metrics["assignment_success_rate"] = float(stats.avg_success_rate or 0)
        
        return metrics
    
    async def get_order_details(self, order_id: int) -> Optional[dict]:
        """
        Get detailed order information.
        
        Args:
            order_id: The order ID
            
        Returns:
            dict: Order details including requirements
        """
        result = await self.db.execute(
            select(Order).where(Order.id == order_id)
        )
        order = result.scalar_one_or_none()
        
        if not order:
            return None
        
        return {
            "id": order.id,
            "title": order.title,
            "description": order.description,
            "category": order.category,
            "budget_min": float(order.budget_min) if order.budget_min else None,
            "budget_max": float(order.budget_max) if order.budget_max else None,
            "timeline_days": order.timeline_days,
            "skills_required": order.skills_required or [],
            "status": order.status,
            "deadline": order.deadline.isoformat() if order.deadline else None
        }
    
    async def get_order_applications(self, order_id: int) -> list[dict]:
        """
        Get all applications for an order with applicant details.
        
        Args:
            order_id: The order ID
            
        Returns:
            list: Applications with applicant profiles
        """
        result = await self.db.execute(
            select(Application, User, UserProfile)
            .join(User, Application.opc_user_id == User.id)
            .outerjoin(UserProfile, User.id == UserProfile.user_id)
            .where(Application.order_id == order_id)
            .order_by(desc(Application.applied_at))
        )
        
        applications = []
        for app, user, profile in result.all():
            app_data = {
                "id": app.id,
                "opc_user_id": app.opc_user_id,
                "opc_name": user.name or f"用户{user.id}",
                "proposal_text": app.proposal_text,
                "timeline_proposed": app.timeline_proposed,
                "budget_proposed": float(app.budget_proposed) if app.budget_proposed else None,
                "status": app.status,
                "match_score": float(app.match_score) if app.match_score else None,
                "applied_at": app.applied_at.isoformat() if app.applied_at else None,
                "skills": profile.skills if profile else {},
                "experience_level": profile.experience_level if profile else "beginner",
                "rating": float(profile.rating) if profile and profile.rating else 0.0,
                "total_orders": profile.total_orders if profile else 0,
                "completed_orders": profile.completed_orders if profile else 0
            }
            applications.append(app_data)
        
        return applications
    
    async def get_assignment_details(self, assignment_id: int) -> Optional[dict]:
        """
        Get detailed assignment information with milestones.
        
        Args:
            assignment_id: The assignment ID
            
        Returns:
            dict: Assignment details with milestones
        """
        result = await self.db.execute(
            select(Assignment, Order, User)
            .join(Order, Assignment.order_id == Order.id)
            .join(User, Assignment.opc_user_id == User.id)
            .where(Assignment.id == assignment_id)
        )
        row = result.one_or_none()
        
        if not row:
            return None
        
        assignment, order, opc = row
        
        # Get milestones
        milestone_result = await self.db.execute(
            select(Milestone).where(Milestone.assignment_id == assignment_id)
            .order_by(Milestone.sequence_number)
        )
        milestones = milestone_result.scalars().all()
        
        return {
            "id": assignment.id,
            "order_id": assignment.order_id,
            "order_title": order.title,
            "opc_user_id": assignment.opc_user_id,
            "opc_name": opc.name or f"用户{opc.id}",
            "agreed_budget": float(assignment.agreed_budget) if assignment.agreed_budget else None,
            "agreed_timeline_days": assignment.agreed_timeline_days,
            "status": assignment.status,
            "start_date": assignment.start_date.isoformat() if assignment.start_date else None,
            "deadline_date": assignment.deadline_date.isoformat() if assignment.deadline_date else None,
            "milestones": [
                {
                    "id": m.id,
                    "sequence_number": m.sequence_number,
                    "title": m.title,
                    "requirements": m.requirements,
                    "status": m.status,
                    "due_date": m.due_date.isoformat() if m.due_date else None,
                    "submitted_at": m.submitted_at.isoformat() if m.submitted_at else None,
                    "submission_notes": m.submission_notes
                }
                for m in milestones
            ]
        }
    
    async def get_milestone_details(self, milestone_id: int) -> Optional[dict]:
        """
        Get detailed milestone information.
        
        Args:
            milestone_id: The milestone ID
            
        Returns:
            dict: Milestone details with assignment context
        """
        result = await self.db.execute(
            select(Milestone, Assignment, Order)
            .join(Assignment, Milestone.assignment_id == Assignment.id)
            .join(Order, Assignment.order_id == Order.id)
            .where(Milestone.id == milestone_id)
        )
        row = result.one_or_none()
        
        if not row:
            return None
        
        milestone, assignment, order = row
        
        return {
            "id": milestone.id,
            "assignment_id": milestone.assignment_id,
            "order_id": order.id,
            "order_title": order.title,
            "sequence_number": milestone.sequence_number,
            "title": milestone.title,
            "requirements": milestone.requirements,
            "status": milestone.status,
            "due_date": milestone.due_date.isoformat() if milestone.due_date else None,
            "submission_url": milestone.submission_url,
            "submission_notes": milestone.submission_notes,
            "submitted_at": milestone.submitted_at.isoformat() if milestone.submitted_at else None,
            "reviewer_feedback": milestone.reviewer_feedback
        }
    
    async def get_available_opcs(self, skills: list[str] = None) -> list[dict]:
        """
        Get available OPC users with optional skill filtering.
        
        Args:
            skills: Optional list of required skills
            
        Returns:
            list: Available OPC profiles
        """
        query = select(User, UserProfile).join(
            UserProfile, User.id == UserProfile.user_id
        ).where(
            User.role == "learner"  # OPC users are learners
        )
        
        result = await self.db.execute(query)
        
        opcs = []
        for user, profile in result.all():
            if not profile:
                continue
                
            opc_data = {
                "id": user.id,
                "name": user.name or f"用户{user.id}",
                "skills": profile.skills or {},
                "experience_level": profile.experience_level,
                "rating": float(profile.rating) if profile.rating else 0.0,
                "total_orders": profile.total_orders,
                "completed_orders": profile.completed_orders,
                "hourly_rate": float(profile.hourly_rate) if profile.hourly_rate else None,
                "location": profile.location
            }
            
            # Calculate skill match if skills provided
            if skills:
                opc_skills = set(profile.skills.keys() if profile.skills else [])
                required_skills = set(skills)
                if required_skills:
                    intersection = opc_skills.intersection(required_skills)
                    union = opc_skills.union(required_skills)
                    opc_data["skill_match_score"] = len(intersection) / len(union) if union else 0
                else:
                    opc_data["skill_match_score"] = 0
            
            opcs.append(opc_data)
        
        return opcs
    
    async def get_agent_session_state(
        self, 
        user_id: int, 
        session_id: str, 
        agent_type: str
    ) -> Optional[dict]:
        """
        Get session state from agent logs.
        
        Args:
            user_id: The user ID
            session_id: Session identifier
            agent_type: Type of agent
            
        Returns:
            dict: Session state data
        """
        result = await self.db.execute(
            select(AgentLog).where(
                AgentLog.user_id == user_id,
                AgentLog.session_id == session_id,
                AgentLog.agent_type == agent_type
            ).order_by(desc(AgentLog.created_at))
        )
        log = result.scalar_one_or_none()
        
        if log and log.output_data:
            return log.output_data.get("session_state") or log.output_data
        
        return None


# Service instance
context_bus = SharedContext
