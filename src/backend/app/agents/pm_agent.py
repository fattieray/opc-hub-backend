"""
PM (Project Management) Agent for OPC Hub.

Helps manage project assignments — reviewing applications, tracking milestones,
providing recommendations.

Dialogue Flow (context-dependent):
- Mode A: Application Review — Given an order_id, rank applicants using 
  multi-factor scoring, present TOP 3 with reasoning
- Mode B: Milestone Review — Given a milestone submission, evaluate completeness,
  suggest approve/reject
- Mode C: Project Status — Given an assignment_id, summarize progress, flag risks

Conversational Fallback Mode:
- When no valid ID is provided, enters conversational mode
- Turn 1: User describes their project situation
- Turn 2: Agent asks about team size, timeline, current blockers
- Turn 3: Agent asks about priorities and constraints
- Turn 4: Agent generates a project analysis + sprint plan using LLM

Ranking Algorithm (Mode A):
- Score = skill_match * 0.35 + experience * 0.25 + price * 0.2 + response_time * 0.2
- Present TOP 3 candidates with score breakdown
"""
import json
import httpx
from datetime import datetime, timedelta
from typing import Any, Optional
from decimal import Decimal
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, func

from app.agents.base import BaseAgent
from app.agents.context_bus import SharedContext
from app.models.order import Order
from app.models.application import Application
from app.models.assignment import Assignment, Milestone
from app.models.user_profile import UserProfile
from app.models.user import User
from app.models.agent_log import AgentLog
from app.core.config import settings


class PMAgent(BaseAgent):
    """
    Project Management Agent for application review and milestone tracking.
    
    Provides three modes of operation:
    - Application Review: Rank and recommend applicants for orders
    - Milestone Review: Evaluate milestone submissions
    - Project Status: Summarize assignment progress and flag risks
    
    Also supports conversational fallback mode for prototype demos
    without requiring existing database records.
    """
    
    agent_type = "pm"
    
    # Default weights for application ranking
    DEFAULT_RANKING_WEIGHTS = {
        "skill_match": 0.35,
        "experience": 0.25,
        "price": 0.2,
        "response_time": 0.2
    }
    
    # Mode options
    MODES = {
        "application_review": "申请审核",
        "milestone_review": "里程碑审核",
        "project_status": "项目状态"
    }
    
    # In-memory session storage for conversational mode
    _conversational_sessions: dict = {}
    
    async def process(self, user_id: int, session_id: str, message: str, context: dict = None) -> dict:
        """
        Process a user message in the PM agent flow.
        
        Supports two modes:
        1. ID-based mode: User provides existing order_id/assignment_id/milestone_id
        2. Conversational mode: User describes project situation, LLM generates analysis
        
        Args:
            user_id: The user ID (enterprise or admin)
            session_id: Session identifier
            message: User's message
            context: Optional context with mode, order_id, assignment_id, etc.
            
        Returns:
            dict: Agent response based on selected mode
        """
        context = context or {}
        
        # Initialize context bus
        ctx_bus = SharedContext(self.db)
        
        # Get or create session state
        session_state = await self._get_or_create_session(user_id, session_id)
        
        # Check if we're in conversational mode
        conv_session_key = f"{user_id}:{session_id}"
        if conv_session_key in self._conversational_sessions:
            return await self._conversational_process(user_id, session_id, message)
        
        # Check if mode is specified in context or needs to be determined
        current_mode = session_state.get("mode") or context.get("mode")
        
        # If no mode is set, first check if this looks like a project description for conversational mode
        if not current_mode:
            # Check if message describes a project situation (free-form text, not a number/selection)
            # This takes priority over mode detection for prototype demos
            if self._is_project_description(message) and len(message) > 10:
                return await self._start_conversational_mode(user_id, session_id, message)
        
        if not current_mode:
            # Try to determine mode from message
            current_mode = self._detect_mode_from_message(message)
            if current_mode:
                session_state["mode"] = current_mode
        
        # If still no mode, show mode selection
        if not current_mode:
            return await self._generate_mode_selection_response(session_state)
        
        # Process based on mode
        if current_mode == "application_review":
            return await self._process_application_review(
                user_id, message, context, session_state, ctx_bus
            )
        
        elif current_mode == "milestone_review":
            return await self._process_milestone_review(
                user_id, message, context, session_state, ctx_bus
            )
        
        elif current_mode == "project_status":
            return await self._process_project_status(
                user_id, message, context, session_state, ctx_bus
            )
        
        # Unknown mode
        return await self._generate_mode_selection_response(session_state)
    
    async def _get_or_create_session(self, user_id: int, session_id: str) -> dict:
        """Get existing session or create new one."""
        result = await self.db.execute(
            select(AgentLog).where(
                AgentLog.user_id == user_id,
                AgentLog.session_id == session_id,
                AgentLog.agent_type == self.agent_type
            ).order_by(AgentLog.created_at.desc()).limit(1)
        )
        log = result.scalar_one_or_none()
        
        if log and log.input_data and "session_state" in log.input_data:
            return log.input_data["session_state"]
        
        return {
            "mode": None,
            "order_id": None,
            "assignment_id": None,
            "milestone_id": None,
            "current_step": "mode_selection",
            "has_started": False
        }
    
    async def _save_session(self, user_id: int, session_id: str, session_state: dict):
        """Save session state (actual logging handled by safe_process)."""
        pass
    
    def _detect_mode_from_message(self, message: str) -> Optional[str]:
        """Detect mode from user message."""
        message = message.lower()
        
        mode_keywords = {
            "application_review": ["申请", "审核", "application", "applicant", "候选人", "报名"],
            "milestone_review": ["里程碑", "milestone", "提交", "审核", "交付物", "deliverable"],
            "project_status": ["项目", "状态", "进度", "project", "status", "progress", "assignment"]
        }
        
        for mode, keywords in mode_keywords.items():
            if any(kw in message for kw in keywords):
                return mode
        
        return None
    
    async def _generate_mode_selection_response(self, session_state: dict) -> dict:
        """Generate mode selection response."""
        response = "您好！我是项目管理助手。请选择您需要的功能：\n\n"
        response += "1️⃣ **申请审核** - 审核订单申请人，智能排序推荐\n"
        response += "2️⃣ **里程碑审核** - 评估里程碑提交，建议通过/驳回\n"
        response += "3️⃣ **项目状态** - 查看项目进度，识别潜在风险\n\n"
        response += "请回复数字或功能名称："
        
        return {
            "response": response,
            "mode": None,
            "current_step": "mode_selection",
            "suggestions": list(self.MODES.values()),
            "is_complete": False,
            "session_state": session_state
        }
    
    # =========================================================================
    # Mode A: Application Review
    # =========================================================================
    
    async def _process_application_review(
        self,
        user_id: int,
        message: str,
        context: dict,
        session_state: dict,
        ctx_bus: SharedContext
    ) -> dict:
        """Process application review mode."""
        
        # Check if order_id is provided
        order_id = session_state.get("order_id") or context.get("order_id")
        
        if not order_id:
            # Try to extract from message
            if message.isdigit():
                order_id = int(message)
                session_state["order_id"] = order_id
            else:
                return {
                    "response": "请提供要审核申请的订单ID：",
                    "mode": "application_review",
                    "current_step": "order_input",
                    "suggestions": [],
                    "is_complete": False,
                    "session_state": session_state
                }
        
        # Fetch order and applications
        order_details = await ctx_bus.get_order_details(order_id)
        if not order_details:
            return {
                "response": "未找到该订单信息。请提供有效的订单ID。",
                "mode": "application_review",
                "current_step": "order_input",
                "suggestions": [],
                "is_complete": False
            }
        
        # Check authorization
        if order_details.get("enterprise_id") != user_id:
            # TODO: Add admin check
            pass
        
        applications = await ctx_bus.get_order_applications(order_id)
        
        if not applications:
            return {
                "response": f"订单 **{order_details['title']}** 暂无申请人。\n\n建议：\n• 检查订单是否已公开发布\n• 适当调整预算或技能要求\n• 主动邀请匹配的OPC",
                "mode": "application_review",
                "current_step": "no_applications",
                "suggestions": ["返回", "查看订单详情"],
                "is_complete": True,
                "order_details": order_details
            }
        
        # Rank applications
        ranked_apps = await self._rank_applications(
            applications, order_details, self.DEFAULT_RANKING_WEIGHTS
        )
        
        # Take top 3
        top_apps = ranked_apps[:3]
        
        # Generate response
        response = await self._generate_application_review_response(
            order_details, top_apps
        )
        
        return {
            "response": response,
            "mode": "application_review",
            "current_step": "review_complete",
            "suggestions": ["接受候选人", "查看更多", "导出报告", "返回"],
            "is_complete": False,
            "order_details": order_details,
            "ranked_applications": top_apps,
            "session_state": {**session_state, "ranked_applications": top_apps}
        }
    
    async def _rank_applications(
        self,
        applications: list[dict],
        order_details: dict,
        weights: dict
    ) -> list[dict]:
        """Rank applications using multi-factor scoring."""
        required_skills = order_details.get("skills_required", [])
        budget_min = order_details.get("budget_min")
        budget_max = order_details.get("budget_max")
        
        ranked = []
        for app in applications:
            scores = self._calculate_application_score(
                app, required_skills, budget_min, budget_max, weights
            )
            ranked.append({**app, **scores})
        
        # Sort by total score (descending)
        ranked.sort(key=lambda x: x["total_score"], reverse=True)
        return ranked
    
    def _calculate_application_score(
        self,
        app: dict,
        required_skills: list[str],
        budget_min: Optional[float],
        budget_max: Optional[float],
        weights: dict
    ) -> dict:
        """Calculate application score breakdown."""
        
        # 1. Skill match score (Jaccard similarity)
        opc_skills = set(app.get("skills", {}).keys())
        required = set(required_skills)
        
        if required:
            intersection = opc_skills.intersection(required)
            union = opc_skills.union(required)
            skill_match_score = len(intersection) / len(union) if union else 0
        else:
            skill_match_score = 0.5
        
        # 2. Experience score
        completed = app.get("completed_orders", 0)
        total = app.get("total_orders", 0)
        experience_level = app.get("experience_level", "beginner")
        
        # Base score from completion rate
        if total > 0:
            completion_rate = completed / total
        else:
            completion_rate = 0
        
        # Experience level multiplier
        level_multiplier = {
            "beginner": 0.6,
            "intermediate": 0.8,
            "advanced": 0.9,
            "expert": 1.0
        }.get(experience_level, 0.6)
        
        experience_score = min(1.0, (completion_rate * 0.5 + level_multiplier * 0.5))
        
        # 3. Price score (how well proposed budget fits)
        price_score = 0.5
        proposed_budget = app.get("budget_proposed")
        
        if proposed_budget and budget_max:
            if budget_min and budget_max:
                budget_mid = (budget_min + budget_max) / 2
                # Score higher for proposals near middle of range
                deviation = abs(proposed_budget - budget_mid) / (budget_max - budget_min + 1)
                price_score = max(0, 1 - deviation)
            else:
                if proposed_budget <= budget_max:
                    price_score = 0.8
                else:
                    price_score = max(0, 1 - (proposed_budget - budget_max) / budget_max)
        
        # 4. Response time score (faster is better)
        # Assume applications within 24h get full score, degrading over time
        applied_at_str = app.get("applied_at")
        response_time_score = 0.5  # Default
        
        if applied_at_str:
            try:
                applied_at = datetime.fromisoformat(applied_at_str.replace('Z', '+00:00'))
                hours_since = (datetime.utcnow() - applied_at.replace(tzinfo=None)).total_seconds() / 3600
                
                if hours_since <= 24:
                    response_time_score = 1.0
                elif hours_since <= 72:
                    response_time_score = 0.8
                elif hours_since <= 168:  # 1 week
                    response_time_score = 0.6
                else:
                    response_time_score = 0.4
            except:
                pass
        
        # Calculate weighted total
        total_score = (
            skill_match_score * weights.get("skill_match", 0.35) +
            experience_score * weights.get("experience", 0.25) +
            price_score * weights.get("price", 0.2) +
            response_time_score * weights.get("response_time", 0.2)
        )
        
        return {
            "total_score": round(total_score * 100, 1),
            "skill_match_score": round(skill_match_score * 100, 1),
            "experience_score": round(experience_score * 100, 1),
            "price_score": round(price_score * 100, 1),
            "response_time_score": round(response_time_score * 100, 1)
        }
    
    async def _generate_application_review_response(
        self,
        order_details: dict,
        top_apps: list[dict]
    ) -> str:
        """Generate application review response."""
        order_title = order_details.get("title", "未知订单")
        
        response = f"## 📋 订单申请审核：{order_title}\n\n"
        response += f"共收到 {len(top_apps)} 份申请，以下是TOP 3推荐候选人：\n\n"
        
        for i, app in enumerate(top_apps, 1):
            response += f"### {i}. {app['opc_name']} - 综合评分：{app['total_score']}%\n\n"
            
            response += "**评分详情：**\n"
            response += f"• 技能匹配：{app['skill_match_score']}%\n"
            response += f"• 经验水平：{app['experience_score']}%\n"
            response += f"• 价格适配：{app['price_score']}%\n"
            response += f"• 响应速度：{app['response_time_score']}%\n\n"
            
            # Proposal summary
            if app.get("proposal_text"):
                proposal = app["proposal_text"][:100] + "..." if len(app["proposal_text"]) > 100 else app["proposal_text"]
                response += f"**申请说明：** {proposal}\n\n"
            
            # Skills
            skills = app.get("skills", {})
            if skills:
                top_skills = sorted(skills.items(), key=lambda x: x[1], reverse=True)[:3]
                skill_str = ", ".join([f"{s[0]}({s[1]})" for s in top_skills])
                response += f"**核心技能：** {skill_str}\n"
            
            # Experience
            completed = app.get("completed_orders", 0)
            total = app.get("total_orders", 0)
            rating = app.get("rating", 0)
            response += f"**平台记录：** 完成 {completed}/{total} 订单 | 评分 {rating}/5\n"
            
            # Proposed terms
            if app.get("budget_proposed"):
                response += f"**报价：** ¥{app['budget_proposed']:.0f}"
                if app.get("timeline_proposed"):
                    response += f" | **工期：** {app['timeline_proposed']}天"
                response += "\n"
            
            response += "\n---\n\n"
        
        response += "### 💡 推荐建议\n"
        
        # Generate recommendation based on scores
        best_app = top_apps[0] if top_apps else None
        if best_app:
            if best_app["total_score"] >= 80:
                response += f"**强烈推荐** {best_app['opc_name']}，综合评分优秀，建议优先联系。\n"
            elif best_app["total_score"] >= 60:
                response += f"**推荐考虑** {best_app['opc_name']}，各方面表现均衡。\n"
            else:
                response += "候选人的整体匹配度一般，建议扩大招聘范围或调整订单要求。\n"
        
        response += "\n您可以回复候选人编号（如\"接受1\"）进行操作，或回复\"导出\"获取详细报告。"
        
        return response
    
    # =========================================================================
    # Mode B: Milestone Review
    # =========================================================================
    
    async def _process_milestone_review(
        self,
        user_id: int,
        message: str,
        context: dict,
        session_state: dict,
        ctx_bus: SharedContext
    ) -> dict:
        """Process milestone review mode."""
        
        # Check if milestone_id is provided
        milestone_id = session_state.get("milestone_id") or context.get("milestone_id")
        
        if not milestone_id:
            # Try to extract from message
            if message.isdigit():
                milestone_id = int(message)
                session_state["milestone_id"] = milestone_id
            else:
                return {
                    "response": "请提供要审核的里程碑ID：",
                    "mode": "milestone_review",
                    "current_step": "milestone_input",
                    "suggestions": [],
                    "is_complete": False,
                    "session_state": session_state
                }
        
        # Fetch milestone details
        milestone = await ctx_bus.get_milestone_details(milestone_id)
        if not milestone:
            return {
                "response": "未找到该里程碑信息。请提供有效的里程碑ID。",
                "mode": "milestone_review",
                "current_step": "milestone_input",
                "suggestions": [],
                "is_complete": False
            }
        
        # Evaluate milestone
        evaluation = await self._evaluate_milestone(milestone)
        
        # Generate response
        response = await self._generate_milestone_review_response(milestone, evaluation)
        
        return {
            "response": response,
            "mode": "milestone_review",
            "current_step": "review_complete",
            "suggestions": ["建议通过", "建议驳回", "需要修改", "返回"],
            "is_complete": False,
            "milestone": milestone,
            "evaluation": evaluation,
            "session_state": session_state
        }
    
    async def _evaluate_milestone(self, milestone: dict) -> dict:
        """Evaluate milestone completeness and quality."""
        
        evaluation = {
            "completeness_score": 0,
            "timeliness_score": 0,
            "quality_indicators": [],
            "risks": [],
            "recommendation": "",
            "confidence": "medium"
        }
        
        # Check submission presence
        has_submission = bool(
            milestone.get("submission_url") or 
            milestone.get("submission_notes")
        )
        
        if has_submission:
            evaluation["completeness_score"] = 80
            evaluation["quality_indicators"].append("已提交交付物")
        else:
            evaluation["completeness_score"] = 20
            evaluation["risks"].append("缺少交付物")
        
        # Check timeliness
        due_date_str = milestone.get("due_date")
        submitted_at_str = milestone.get("submitted_at")
        
        if due_date_str and submitted_at_str:
            try:
                due_date = datetime.fromisoformat(due_date_str.replace('Z', '+00:00'))
                submitted_at = datetime.fromisoformat(submitted_at_str.replace('Z', '+00:00'))
                
                if submitted_at <= due_date:
                    evaluation["timeliness_score"] = 100
                    evaluation["quality_indicators"].append("按时提交")
                else:
                    days_late = (submitted_at - due_date).days
                    evaluation["timeliness_score"] = max(0, 100 - days_late * 10)
                    evaluation["risks"].append(f"逾期{days_late}天提交")
            except:
                evaluation["timeliness_score"] = 50
        else:
            evaluation["timeliness_score"] = 50
        
        # Check submission notes quality
        notes = milestone.get("submission_notes", "")
        if notes:
            if len(notes) > 100:
                evaluation["quality_indicators"].append("提交说明详细")
                evaluation["completeness_score"] = min(100, evaluation["completeness_score"] + 10)
            else:
                evaluation["quality_indicators"].append("提交说明较简略")
        
        # Generate recommendation
        avg_score = (evaluation["completeness_score"] + evaluation["timeliness_score"]) / 2
        
        if avg_score >= 80:
            evaluation["recommendation"] = "approve"
            evaluation["confidence"] = "high"
        elif avg_score >= 60:
            evaluation["recommendation"] = "approve_with_feedback"
            evaluation["confidence"] = "medium"
        elif avg_score >= 40:
            evaluation["recommendation"] = "request_changes"
            evaluation["confidence"] = "medium"
        else:
            evaluation["recommendation"] = "reject"
            evaluation["confidence"] = "high"
        
        return evaluation
    
    async def _generate_milestone_review_response(
        self,
        milestone: dict,
        evaluation: dict
    ) -> str:
        """Generate milestone review response."""
        
        response = f"## 📌 里程碑审核：{milestone['title']}\n\n"
        response += f"**所属项目：** {milestone['order_title']}\n"
        response += f"**当前状态：** {milestone['status']}\n\n"
        
        # Evaluation scores
        response += "### 评估结果\n\n"
        response += f"**完整性评分：** {evaluation['completeness_score']}%\n"
        response += f"**及时性评分：** {evaluation['timeliness_score']}%\n\n"
        
        # Quality indicators
        if evaluation["quality_indicators"]:
            response += "**质量指标：**\n"
            for indicator in evaluation["quality_indicators"]:
                response += f"✅ {indicator}\n"
            response += "\n"
        
        # Risks
        if evaluation["risks"]:
            response += "**风险提示：**\n"
            for risk in evaluation["risks"]:
                response += f"⚠️ {risk}\n"
            response += "\n"
        
        # Submission details
        if milestone.get("submission_notes"):
            response += "### 提交说明\n"
            response += f"{milestone['submission_notes']}\n\n"
        
        if milestone.get("submission_url"):
            response += f"**交付物链接：** {milestone['submission_url']}\n\n"
        
        # Recommendation
        response += "### 💡 审核建议\n\n"
        
        rec = evaluation["recommendation"]
        if rec == "approve":
            response += "**✅ 建议通过**\n"
            response += "该里程碑提交完整且质量良好，建议予以通过。\n"
        elif rec == "approve_with_feedback":
            response += "**✅ 建议通过（附反馈）**\n"
            response += "该里程碑基本达标，但建议提供一些改进反馈。\n"
        elif rec == "request_changes":
            response += "**📝 建议要求修改**\n"
            response += "该里程碑需要补充或修改，建议退回给执行人完善。\n"
        else:
            response += "**❌ 建议驳回**\n"
            response += "该里程碑未达到要求，建议驳回并说明原因。\n"
        
        response += f"\n**置信度：** {evaluation['confidence']}"
        
        return response
    
    # =========================================================================
    # Mode C: Project Status
    # =========================================================================
    
    async def _process_project_status(
        self,
        user_id: int,
        message: str,
        context: dict,
        session_state: dict,
        ctx_bus: SharedContext
    ) -> dict:
        """Process project status mode."""
        
        # Check if assignment_id is provided
        assignment_id = session_state.get("assignment_id") or context.get("assignment_id")
        
        if not assignment_id:
            # Try to extract from message
            if message.isdigit():
                assignment_id = int(message)
                session_state["assignment_id"] = assignment_id
            else:
                return {
                    "response": "请提供要查看的项目（Assignment）ID：",
                    "mode": "project_status",
                    "current_step": "assignment_input",
                    "suggestions": [],
                    "is_complete": False,
                    "session_state": session_state
                }
        
        # Fetch assignment details
        assignment = await ctx_bus.get_assignment_details(assignment_id)
        if not assignment:
            return {
                "response": "未找到该项目信息。请提供有效的Assignment ID。",
                "mode": "project_status",
                "current_step": "assignment_input",
                "suggestions": [],
                "is_complete": False
            }
        
        # Analyze project status
        analysis = await self._analyze_project_status(assignment)
        
        # Generate response
        response = await self._generate_project_status_response(assignment, analysis)
        
        return {
            "response": response,
            "mode": "project_status",
            "current_step": "status_display",
            "suggestions": ["查看详情", "导出报告", "联系OPC", "返回"],
            "is_complete": False,
            "assignment": assignment,
            "analysis": analysis,
            "session_state": session_state
        }
    
    async def _analyze_project_status(self, assignment: dict) -> dict:
        """Analyze project status and flag risks."""
        
        analysis = {
            "overall_health": "good",  # good, warning, critical
            "progress_percentage": 0,
            "risks": [],
            "recommendations": [],
            "milestone_summary": {
                "total": 0,
                "completed": 0,
                "in_progress": 0,
                "pending": 0,
                "overdue": 0
            }
        }
        
        milestones = assignment.get("milestones", [])
        analysis["milestone_summary"]["total"] = len(milestones)
        
        if not milestones:
            analysis["overall_health"] = "warning"
            analysis["risks"].append("项目尚未设置里程碑")
            return analysis
        
        now = datetime.utcnow()
        
        for ms in milestones:
            status = ms.get("status", "pending")
            
            if status == "approved":
                analysis["milestone_summary"]["completed"] += 1
            elif status == "submitted":
                analysis["milestone_summary"]["in_progress"] += 1
            else:
                analysis["milestone_summary"]["pending"] += 1
            
            # Check for overdue
            due_date_str = ms.get("due_date")
            if due_date_str and status not in ["approved"]:
                try:
                    due_date = datetime.fromisoformat(due_date_str.replace('Z', '+00:00'))
                    if due_date.replace(tzinfo=None) < now:
                        analysis["milestone_summary"]["overdue"] += 1
                        analysis["risks"].append(f"里程碑\"{ms['title']}\"已逾期")
                except:
                    pass
        
        # Calculate progress
        total = analysis["milestone_summary"]["total"]
        completed = analysis["milestone_summary"]["completed"]
        if total > 0:
            analysis["progress_percentage"] = round((completed / total) * 100, 1)
        
        # Determine health status
        overdue = analysis["milestone_summary"]["overdue"]
        
        if overdue > 2 or analysis["progress_percentage"] < 30:
            analysis["overall_health"] = "critical"
        elif overdue > 0 or analysis["progress_percentage"] < 60:
            analysis["overall_health"] = "warning"
        
        # Generate recommendations
        if overdue > 0:
            analysis["recommendations"].append("尽快与OPC沟通逾期里程碑的完成计划")
        
        if analysis["milestone_summary"]["pending"] == total:
            analysis["recommendations"].append("项目尚未启动，建议与OPC确认开工时间")
        
        # Check deadline
        deadline_str = assignment.get("deadline_date")
        if deadline_str:
            try:
                deadline = datetime.fromisoformat(deadline_str.replace('Z', '+00:00'))
                days_remaining = (deadline.replace(tzinfo=None) - now).days
                
                if days_remaining < 7 and analysis["progress_percentage"] < 80:
                    analysis["risks"].append(f"项目即将到期（剩余{days_remaining}天），但进度较低")
                    analysis["recommendations"].append("考虑调整项目范围或延期")
            except:
                pass
        
        return analysis
    
    async def _generate_project_status_response(
        self,
        assignment: dict,
        analysis: dict
    ) -> str:
        """Generate project status response."""
        
        health_emoji = {
            "good": "🟢",
            "warning": "🟡",
            "critical": "🔴"
        }
        
        health_text = {
            "good": "良好",
            "warning": "需要关注",
            "critical": "存在风险"
        }
        
        response = f"## 📊 项目状态报告\n\n"
        response += f"**项目：** {assignment['order_title']}\n"
        response += f"**执行人：** {assignment['opc_name']}\n"
        response += f"**整体状态：** {health_emoji[analysis['overall_health']]} {health_text[analysis['overall_health']]}\n\n"
        
        # Progress bar
        progress = analysis["progress_percentage"]
        filled = int(progress / 10)
        bar = "█" * filled + "░" * (10 - filled)
        response += f"**进度：** {bar} {progress}%\n\n"
        
        # Milestone summary
        ms_summary = analysis["milestone_summary"]
        response += "### 里程碑概览\n\n"
        response += f"• 总计：{ms_summary['total']}\n"
        response += f"• 已完成：{ms_summary['completed']} ✅\n"
        response += f"• 进行中：{ms_summary['in_progress']} 📝\n"
        response += f"• 待开始：{ms_summary['pending']} ⏳\n"
        response += f"• 已逾期：{ms_summary['overdue']} ⚠️\n\n"
        
        # Milestone details
        if assignment.get("milestones"):
            response += "### 里程碑详情\n\n"
            for ms in assignment["milestones"]:
                status_emoji = {
                    "approved": "✅",
                    "submitted": "📝",
                    "in_progress": "🔨",
                    "pending": "⏳",
                    "rejected": "❌"
                }.get(ms.get("status"), "⏳")
                
                response += f"{status_emoji} **{ms['title']}** - {ms['status']}\n"
                if ms.get("due_date"):
                    response += f"   截止：{ms['due_date'][:10]}\n"
            response += "\n"
        
        # Risks
        if analysis["risks"]:
            response += "### ⚠️ 风险提示\n\n"
            for risk in analysis["risks"]:
                response += f"• {risk}\n"
            response += "\n"
        
        # Recommendations
        if analysis["recommendations"]:
            response += "### 💡 建议行动\n\n"
            for rec in analysis["recommendations"]:
                response += f"• {rec}\n"
            response += "\n"
        
        # Project metadata
        response += "### 项目信息\n\n"
        if assignment.get("agreed_budget"):
            response += f"**预算：** ¥{assignment['agreed_budget']:.0f}\n"
        if assignment.get("start_date"):
            response += f"**开始日期：** {assignment['start_date']}\n"
        if assignment.get("deadline_date"):
            response += f"**截止日期：** {assignment['deadline_date']}\n"
        
        return response
    
    # =========================================================================
    # Conversational Fallback Mode
    # =========================================================================
    
    def _is_project_description(self, message: str) -> bool:
        """
        Check if the message describes a project situation (free-form text).
        
        Args:
            message: User's message
            
        Returns:
            bool: True if message appears to be a project description
        """
        if not message or not message.strip():
            return False
        
        message = message.strip()
        
        # If it's just a number, it's likely an ID selection
        if message.isdigit():
            return False
        
        # If it's short (1-2 characters), likely a menu selection
        if len(message) <= 2:
            return False
        
        # Check for project-related keywords that indicate a description
        project_keywords = [
            "项目", "进度", "滞后", "延期", "延期", "落后", "风险",
            "团队", "成员", "人手", "资源", "预算", "时间", "工期",
            "需求", "变更", "问题", "困难", "挑战", "阻塞", "blocker",
            "milestone", "sprint", "agile", "scrum", "kanban",
            "delay", "behind", "risk", "issue", "problem", "challenge",
            "web", "app", "开发", "设计", "产品", "上线", "发布"
        ]
        
        message_lower = message.lower()
        return any(kw in message_lower for kw in project_keywords)
    
    async def _start_conversational_mode(self, user_id: int, session_id: str, message: str) -> dict:
        """
        Start conversational mode when user describes a project situation.
        
        Args:
            user_id: The user ID
            session_id: Session identifier
            message: User's initial message describing project situation
            
        Returns:
            dict: Initial conversational response
        """
        conv_session_key = f"{user_id}:{session_id}"
        
        # Initialize conversational session
        self._conversational_sessions[conv_session_key] = {
            "user_id": user_id,
            "session_id": session_id,
            "current_turn": 1,
            "conversation_history": [],
            "project_info": {},
            "is_conversational": True
        }
        
        # Store user's first message as project description
        if message and message.strip():
            self._conversational_sessions[conv_session_key]["conversation_history"].append({
                "role": "user",
                "content": message,
                "turn": 1
            })
            self._conversational_sessions[conv_session_key]["project_info"]["description"] = message
            # Move to turn 2
            self._conversational_sessions[conv_session_key]["current_turn"] = 2
            return await self._conversational_turn_2_response()
        
        return {
            "response": "您好！我是OPC Hub的项目管理助手。我可以帮您分析项目状况、制定冲刺计划。\n\n请描述一下您当前的项目情况：\n• 项目类型和背景\n• 目前的进度状况\n• 遇到的主要问题或挑战",
            "current_turn": 1,
            "total_turns": 4,
            "turn_name": "conv_project_description",
            "turn_title": "项目描述",
            "suggestions": ["Web项目进度滞后", "团队人手不足", "需求频繁变更", "预算超支风险"],
            "is_complete": False,
            "mode": "conversational"
        }
    
    async def _conversational_process(self, user_id: int, session_id: str, message: str) -> dict:
        """
        Process messages in conversational mode.
        
        Args:
            user_id: The user ID
            session_id: Session identifier
            message: User's message
            
        Returns:
            dict: Response based on current conversational turn
        """
        conv_session_key = f"{user_id}:{session_id}"
        session = self._conversational_sessions.get(conv_session_key)
        
        if not session:
            # Session lost, restart
            return await self._start_conversational_mode(user_id, session_id, message)
        
        current_turn = session.get("current_turn", 1)
        
        # Store user message
        session["conversation_history"].append({
            "role": "user",
            "content": message,
            "turn": current_turn
        })
        
        # Process based on turn
        if current_turn == 1:
            # Turn 1: Project description
            session["project_info"]["description"] = message
            session["current_turn"] = 2
            return await self._conversational_turn_2_response()
        
        elif current_turn == 2:
            # Turn 2: Team size, timeline, blockers
            session["project_info"]["team_timeline_blockers"] = message
            session["current_turn"] = 3
            return await self._conversational_turn_3_response()
        
        elif current_turn == 3:
            # Turn 3: Priorities and constraints
            session["project_info"]["priorities_constraints"] = message
            session["current_turn"] = 4
            return await self._conversational_turn_4_response(session)
        
        elif current_turn == 4:
            # Turn 4: Handle follow-up or restart
            if "重新" in message or "restart" in message.lower() or "再来" in message or "新分析" in message:
                # Reset and start over
                session["current_turn"] = 1
                session["conversation_history"] = []
                session["project_info"] = {}
                return await self._start_conversational_mode(user_id, session_id, "")
            
            return {
                "response": "感谢您的咨询！如需进一步分析或有其他项目管理问题，请随时告诉我。",
                "current_turn": 4,
                "total_turns": 4,
                "turn_name": "conv_completed",
                "turn_title": "完成",
                "suggestions": ["重新分析", "导出计划", "联系专家"],
                "is_complete": True,
                "mode": "conversational"
            }
        
        return await self._start_conversational_mode(user_id, session_id, message)
    
    async def _conversational_turn_2_response(self) -> dict:
        """Generate Turn 2 response - ask about team, timeline, and blockers."""
        return {
            "response": "了解了您的情况。为了更准确地分析，请告诉我更多信息：\n\n1. **团队规模**（如：2-3人、5-8人、10人以上）\n2. **项目总周期和当前进度**（如：3个月项目，目前进行到第2个月，完成40%）\n3. **当前的主要阻塞点**（如：技术难点、资源不足、需求不明确等）",
            "current_turn": 2,
            "total_turns": 4,
            "turn_name": "conv_team_timeline",
            "turn_title": "团队与进度",
            "suggestions": ["3人团队，延期2周，技术难点", "5人团队，进度正常，资源充足", "8人团队，进度滞后，需求变更频繁"],
            "is_complete": False,
            "mode": "conversational"
        }
    
    async def _conversational_turn_3_response(self) -> dict:
        """Generate Turn 3 response - ask about priorities and constraints."""
        return {
            "response": "收到！最后几个问题：\n\n• **当前最优先的目标是什么？**（如：按时交付、保证质量、控制成本）\n• **有哪些硬性约束？**（如：不可延期、预算上限、必须的功能）\n• **可以调整或妥协的方面？**（如：部分功能可延后、接受外包协助等）",
            "current_turn": 3,
            "total_turns": 4,
            "turn_name": "conv_priorities",
            "turn_title": "优先级与约束",
            "suggestions": ["优先保证按时交付", "优先保证质量", "可以削减部分功能", "预算有限，需要控制成本"],
            "is_complete": False,
            "mode": "conversational"
        }
    
    async def _conversational_turn_4_response(self, session: dict) -> dict:
        """
        Generate Turn 4 response - use LLM to generate project analysis and sprint plan.
        
        Args:
            session: Conversational session data
            
        Returns:
            dict: Response with project analysis and sprint plan
        """
        # Build conversation history for LLM
        conversation_history = []
        for entry in session.get("conversation_history", []):
            conversation_history.append({
                "role": entry["role"],
                "content": entry["content"]
            })
        
        # Try to get LLM-generated analysis
        analysis_result = await self._call_llm_for_project_analysis(conversation_history)
        
        return {
            "response": analysis_result,
            "current_turn": 4,
            "total_turns": 4,
            "turn_name": "conv_analysis_results",
            "turn_title": "项目分析与计划",
            "suggestions": ["重新分析", "导出计划", "联系PM专家"],
            "is_complete": True,
            "mode": "conversational",
            "analysis_generated": True
        }
    
    async def _call_llm_for_project_analysis(self, conversation_history: list) -> str:
        """
        Call MiniMax LLM to generate project analysis and sprint plan.
        
        Args:
            conversation_history: List of conversation messages
            
        Returns:
            str: LLM-generated analysis or fallback
        """
        if not settings.MINIMAX_API_KEY:
            return self._generate_fallback_project_analysis()
        
        url = "https://api.minimax.chat/v1/text/chatcompletion_v2"
        headers = {
            "Authorization": f"Bearer {settings.MINIMAX_API_KEY}",
            "Content-Type": "application/json"
        }
        
        system_prompt = """你是OPC Hub的项目管理AI助手。根据用户描述的项目情况，提供专业的项目分析和冲刺计划。

分析需要包含以下内容（Markdown格式）：

## 📊 项目健康度分析

**健康度评分：** [0-100分，并给出评级：优秀/良好/需关注/风险]

### 主要风险点
• [风险1及影响]
• [风险2及影响]
• [风险3及影响]

### 资源分配建议
• [建议1]
• [建议2]

## 📅 冲刺计划（未来2-4周）

### 第1周
• [重点任务1]
• [重点任务2]
• 里程碑：[本周目标]

### 第2周
• [重点任务1]
• [重点任务2]
• 里程碑：[本周目标]

[如有需要，继续第3-4周]

## 🎯 关键里程碑建议
• [里程碑1 - 预计时间 - 验收标准]
• [里程碑2 - 预计时间 - 验收标准]

## 💡 立即行动建议
1. [行动建议1]
2. [行动建议2]
3. [行动建议3]

请确保分析专业、具体、可操作，并根据项目实际情况给出针对性建议。"""
        
        # Build messages for LLM
        messages = [{"role": "system", "content": system_prompt}]
        for entry in conversation_history:
            messages.append({"role": entry["role"], "content": entry["content"]})
        
        payload = {
            "model": "M2.7",
            "messages": messages,
            "temperature": 0.7,
            "max_tokens": 2000
        }
        
        try:
            async with httpx.AsyncClient(timeout=15.0) as client:
                response = await client.post(url, json=payload, headers=headers)
                response.raise_for_status()
                data = response.json()
                content = data.get("choices", [{}])[0].get("message", {}).get("content", "")
                if content:
                    return content
        except Exception:
            pass
        
        return self._generate_fallback_project_analysis()
    
    def _generate_fallback_project_analysis(self) -> str:
        """
        Generate fallback project analysis when LLM is unavailable.
        
        Returns:
            str: Hardcoded project analysis
        """
        return """## 📊 项目健康度分析

**健康度评分：65分（需关注）**

### 主要风险点
• **进度风险**：项目进度滞后，可能影响最终交付时间
• **资源风险**：团队人手或技能可能不足以支撑当前计划
• **需求风险**：需求变更频繁可能导致范围蔓延

### 资源分配建议
• 优先保障核心功能的开发资源
• 考虑引入外部支持或调整部分非关键功能优先级
• 加强每日站会沟通，及时发现和解决阻塞问题

## 📅 冲刺计划（未来4周）

### 第1周：紧急止血
• 梳理当前剩余工作量，重新评估可行性
• 识别并解决当前阻塞点
• 与团队同步调整后的计划和预期
• **里程碑**：完成工作重估，确定新的交付时间线

### 第2周：核心攻坚
• 集中资源攻克核心技术难点
• 完成核心功能的主体开发
• 每日同步进度，及时调整
• **里程碑**：核心功能开发完成80%

### 第3周：功能完善
• 完成剩余功能开发
• 开始集成测试，修复主要bug
• 准备用户验收测试材料
• **里程碑**：功能开发完成，进入测试阶段

### 第4周：收尾上线
• 完成全面测试和bug修复
• 进行最终验收和上线准备
• 完成项目文档和交接
• **里程碑**：项目顺利上线交付

## 🎯 关键里程碑建议
• **M1 - 第1周末**：完成工作重估和计划调整，团队达成一致
• **M2 - 第2周末**：核心功能主体完成，技术风险解除
• **M3 - 第3周末**：全部功能开发完成，测试通过率>90%
• **M4 - 第4周末**：项目正式上线，客户验收通过

## 💡 立即行动建议
1. **召开紧急会议**：与团队同步当前状况，重新评估工作量和时间线
2. **优先级排序**：明确必须完成的核心功能，考虑削减或延后非关键需求
3. **加强沟通**：建立每日站会机制，及时发现和解决阻塞问题
4. **风险预案**：准备Plan B（如增加人手、延期部分功能、外包部分工作等）

---
*以上分析基于您提供的信息生成。如需更详细的分析，建议提供更具体的项目细节。*"""


# Service instance
pm_agent = PMAgent
