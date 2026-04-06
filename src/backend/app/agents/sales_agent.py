"""
Sales Agent for OPC Hub.

Helps enterprise users find the right OPC (freelancer) for their posted orders.
Implements OPC-order matching with multi-factor scoring.

Dialogue Flow (3-4 turns):
- Turn 1: Receive order_id, fetch order details, confirm matching criteria
- Turn 2: Present matching preferences (skills priority, budget weight, availability)
- Turn 3: Execute matching and present TOP 5 OPC candidates with scores
- Turn 4: Allow user to shortlist or request re-match with adjusted weights

Conversational Fallback Mode:
- When no order_id is provided, enters conversational mode
- Turn 1: Ask user to describe their service needs
- Turn 2: Ask about budget, timeline, and preferred skills
- Turn 3: Ask about specific requirements or preferences
- Turn 4: Generate mock matching results using LLM

Matching Algorithm:
- Score = skill_match_score * 0.4 + budget_fit * 0.2 + availability * 0.2 + rating * 0.2
- skill_match_score: Jaccard similarity between order required_skills and OPC skills
- budget_fit: How well OPC's rate fits within order budget range
- availability: Whether OPC has capacity (no conflicting active assignments)
- rating: OPC's average rating normalized to 0-1
"""
import json
import httpx
from datetime import datetime
from typing import Any, Optional
from decimal import Decimal
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select, and_, func

from app.agents.base import BaseAgent
from app.agents.context_bus import SharedContext
from app.models.order import Order
from app.models.user_profile import UserProfile
from app.models.user import User
from app.models.assignment import Assignment
from app.models.agent_log import AgentLog
from app.core.config import settings


class SalesAgent(BaseAgent):
    """
    Sales Agent for OPC-order matching and recommendations.
    
    Helps enterprises find the best matching OPCs for their orders
    using a multi-factor scoring algorithm.
    
    Supports both ID-based matching (with existing orders) and
    conversational mode (for prototype demos without real records).
    """
    
    agent_type = "sales"
    
    # Default weights for matching algorithm
    DEFAULT_WEIGHTS = {
        "skill_match": 0.4,
        "budget_fit": 0.2,
        "availability": 0.2,
        "rating": 0.2
    }
    
    # Alternative weight presets
    WEIGHT_PRESETS = {
        "balanced": {"skill_match": 0.4, "budget_fit": 0.2, "availability": 0.2, "rating": 0.2},
        "skill_focused": {"skill_match": 0.6, "budget_fit": 0.1, "availability": 0.15, "rating": 0.15},
        "budget_focused": {"skill_match": 0.25, "budget_fit": 0.5, "availability": 0.1, "rating": 0.15},
        "quality_focused": {"skill_match": 0.3, "budget_fit": 0.1, "availability": 0.1, "rating": 0.5}
    }
    
    # In-memory session storage for conversational mode
    _conversational_sessions: dict = {}
    
    async def process(self, user_id: int, session_id: str, message: str, context: dict = None) -> dict:
        """
        Process a user message in the sales matching flow.
        
        Supports two modes:
        1. ID-based mode: User provides an existing order_id
        2. Conversational mode: User describes needs freely, LLM generates mock matches
        
        Args:
            user_id: The enterprise user ID
            session_id: Session identifier
            message: User's message
            context: Optional context with order_id, weights, etc.
            
        Returns:
            dict: Agent response with matching results or next step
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
        
        # Check if this is a new order_id input
        if not session_state.get("order_id"):
            # Try to extract order_id from message or context
            order_id = context.get("order_id")
            if not order_id and message.isdigit():
                order_id = int(message)
            
            if order_id:
                session_state["order_id"] = order_id
                # Fetch order details
                order_details = await ctx_bus.get_order_details(order_id)
                if order_details:
                    session_state["order_details"] = order_details
                    session_state["current_turn"] = 2
                    await self._save_session(user_id, session_id, session_state)
                    return await self._generate_turn_2_response(session_state)
                else:
                    return {
                        "response": "未找到该订单信息。请提供有效的订单ID。",
                        "current_turn": 1,
                        "total_turns": 4,
                        "turn_name": "order_input",
                        "turn_title": "输入订单",
                        "suggestions": [],
                        "is_complete": False
                    }
            else:
                # No order_id provided - enter conversational mode
                return await self._start_conversational_mode(user_id, session_id, message)
        
        current_turn = session_state.get("current_turn", 1)
        
        # Process based on current turn
        if current_turn == 2:
            # Process weight selection
            result = await self._process_turn_2_input(message, session_state)
            if result.get("valid"):
                session_state["weights"] = result.get("weights", self.DEFAULT_WEIGHTS)
                session_state["current_turn"] = 3
                await self._save_session(user_id, session_id, session_state)
                return await self._execute_matching(session_state, ctx_bus)
            else:
                return {
                    "response": result.get("error", "请选择合适的匹配偏好。"),
                    "current_turn": 2,
                    "total_turns": 4,
                    "turn_name": "preferences",
                    "turn_title": "匹配偏好",
                    "suggestions": list(self.WEIGHT_PRESETS.keys()) + ["自定义权重"],
                    "is_complete": False
                }
        
        elif current_turn == 3:
            # Process user feedback on matches
            result = await self._process_turn_3_input(message, session_state)
            
            if result.get("action") == "shortlist":
                session_state["shortlisted"] = result.get("shortlisted", [])
                session_state["current_turn"] = 4
                await self._save_session(user_id, session_id, session_state)
                return await self._generate_final_response(session_state)
            
            elif result.get("action") == "rematch":
                # Update weights and re-match
                if result.get("weights"):
                    session_state["weights"] = result["weights"]
                return await self._execute_matching(session_state, ctx_bus)
            
            elif result.get("action") == "view_profile":
                opc_id = result.get("opc_id")
                return await self._generate_opc_profile_response(opc_id, session_state)
            
            else:
                # Default: show matches again
                return await self._execute_matching(session_state, ctx_bus)
        
        elif current_turn == 4:
            # Final stage - process any additional actions
            if "重新匹配" in message or "rematch" in message.lower():
                session_state["current_turn"] = 2
                await self._save_session(user_id, session_id, session_state)
                return await self._generate_turn_2_response(session_state)
            
            return await self._generate_final_response(session_state)
        
        # Default response
        return await self._generate_turn_1_response()
    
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
            "order_id": None,
            "order_details": None,
            "current_turn": 1,
            "weights": self.DEFAULT_WEIGHTS.copy(),
            "matches": [],
            "shortlisted": [],
            "has_started": False
        }
    
    async def _save_session(self, user_id: int, session_id: str, session_state: dict):
        """Save session state (actual logging handled by safe_process)."""
        pass
    
    async def _generate_turn_1_response(self) -> dict:
        """Generate Turn 1 response - ask for order_id."""
        return {
            "response": "您好！我是销售助手，帮您找到最适合的OPC服务商。\n\n请输入您要匹配的订单ID：",
            "current_turn": 1,
            "total_turns": 4,
            "turn_name": "order_input",
            "turn_title": "输入订单",
            "suggestions": [],
            "is_complete": False,
            "session_state": {"current_turn": 1}
        }
    
    async def _generate_turn_2_response(self, session_state: dict) -> dict:
        """Generate Turn 2 response - matching preferences."""
        order_details = session_state.get("order_details", {})
        order_title = order_details.get("title", "未知订单")
        
        response = f"已找到订单：**{order_title}**\n\n"
        response += "请选择匹配偏好（决定OPC候选人的排序权重）：\n\n"
        response += "• **balanced** - 均衡考虑（技能40% + 预算20% + 可用性20% + 评分20%）\n"
        response += "• **skill_focused** - 技能优先（技能60% + 其他均衡）\n"
        response += "• **budget_focused** - 预算优先（预算50% + 技能25% + 其他）\n"
        response += "• **quality_focused** - 质量优先（评分50% + 技能30% + 其他）"
        
        return {
            "response": response,
            "current_turn": 2,
            "total_turns": 4,
            "turn_name": "preferences",
            "turn_title": "匹配偏好",
            "suggestions": ["balanced", "skill_focused", "budget_focused", "quality_focused"],
            "is_complete": False,
            "order_details": order_details,
            "session_state": session_state
        }
    
    async def _process_turn_2_input(self, message: str, session_state: dict) -> dict:
        """Process Turn 2 input - weight selection."""
        message = message.strip().lower()
        
        # Map Chinese inputs to preset keys
        preset_map = {
            "均衡": "balanced",
            "平衡": "balanced",
            "balanced": "balanced",
            "技能优先": "skill_focused",
            "技能": "skill_focused",
            "skill_focused": "skill_focused",
            "预算优先": "budget_focused",
            "预算": "budget_focused",
            "budget_focused": "budget_focused",
            "质量优先": "quality_focused",
            "质量": "quality_focused",
            "quality_focused": "quality_focused"
        }
        
        preset_key = preset_map.get(message)
        if preset_key and preset_key in self.WEIGHT_PRESETS:
            return {
                "valid": True,
                "weights": self.WEIGHT_PRESETS[preset_key]
            }
        
        return {
            "valid": False,
            "error": "请从建议选项中选择匹配偏好。"
        }
    
    async def _execute_matching(
        self, 
        session_state: dict, 
        ctx_bus: SharedContext
    ) -> dict:
        """Execute OPC-order matching algorithm."""
        order_details = session_state.get("order_details", {})
        weights = session_state.get("weights", self.DEFAULT_WEIGHTS)
        
        if not order_details:
            return {
                "response": "订单信息缺失，请重新开始。",
                "current_turn": 1,
                "total_turns": 4,
                "turn_name": "error",
                "turn_title": "错误",
                "suggestions": ["重新开始"],
                "is_complete": False
            }
        
        # Get required skills from order
        required_skills = order_details.get("skills_required", [])
        budget_min = order_details.get("budget_min")
        budget_max = order_details.get("budget_max")
        timeline_days = order_details.get("timeline_days")
        
        # Fetch available OPCs
        opcs = await ctx_bus.get_available_opcs(skills=required_skills)
        
        if not opcs:
            return {
                "response": "当前没有可用的OPC服务商。请稍后再试或调整订单要求。",
                "current_turn": 3,
                "total_turns": 4,
                "turn_name": "matching",
                "turn_title": "匹配结果",
                "suggestions": ["调整订单要求", "稍后再试"],
                "is_complete": False,
                "matches": []
            }
        
        # Score each OPC
        scored_opcs = []
        for opc in opcs:
            score_breakdown = await self._calculate_match_score(
                opc, required_skills, budget_min, budget_max, timeline_days, weights
            )
            scored_opcs.append({
                **opc,
                **score_breakdown
            })
        
        # Sort by total score (descending)
        scored_opcs.sort(key=lambda x: x["total_score"], reverse=True)
        
        # Take top 5
        top_matches = scored_opcs[:5]
        session_state["matches"] = top_matches
        
        # Generate response
        response = await self._generate_matching_response(
            order_details, top_matches, weights
        )
        
        return {
            "response": response,
            "current_turn": 3,
            "total_turns": 4,
            "turn_name": "matching",
            "turn_title": "匹配结果",
            "suggestions": [
                "选择候选人",
                "重新匹配",
                "调整权重",
                "查看详情"
            ],
            "is_complete": False,
            "matches": top_matches,
            "session_state": session_state
        }
    
    async def _calculate_match_score(
        self,
        opc: dict,
        required_skills: list[str],
        budget_min: Optional[float],
        budget_max: Optional[float],
        timeline_days: Optional[int],
        weights: dict
    ) -> dict:
        """Calculate match score for an OPC."""
        
        # 1. Skill match score (Jaccard similarity)
        opc_skills = set(opc.get("skills", {}).keys())
        required = set(required_skills)
        
        if required:
            intersection = opc_skills.intersection(required)
            union = opc_skills.union(required)
            skill_match_score = len(intersection) / len(union) if union else 0
        else:
            skill_match_score = 0.5  # Neutral if no skills specified
        
        # 2. Budget fit score
        budget_fit_score = 0.5  # Neutral default
        hourly_rate = opc.get("hourly_rate")
        
        if hourly_rate and budget_max:
            # Assume 160 working hours per month for budget estimation
            estimated_monthly = hourly_rate * 160
            
            if budget_min and budget_max:
                budget_range = budget_max - budget_min
                if budget_range > 0:
                    # How well does the rate fit within range
                    if estimated_monthly < budget_min:
                        budget_fit_score = 0.7  # Under budget (good)
                    elif estimated_monthly <= budget_max:
                        budget_fit_score = 1.0  # Perfect fit
                    else:
                        # Over budget - scale down
                        over_ratio = (estimated_monthly - budget_max) / budget_max
                        budget_fit_score = max(0, 1 - over_ratio)
        
        # 3. Availability score
        availability_score = await self._check_availability(opc["id"])
        
        # 4. Rating score (normalized to 0-1)
        rating = opc.get("rating", 0)
        rating_score = min(1.0, rating / 5.0) if rating else 0.5
        
        # Calculate weighted total score
        total_score = (
            skill_match_score * weights.get("skill_match", 0.4) +
            budget_fit_score * weights.get("budget_fit", 0.2) +
            availability_score * weights.get("availability", 0.2) +
            rating_score * weights.get("rating", 0.2)
        )
        
        return {
            "total_score": round(total_score * 100, 1),
            "skill_match_score": round(skill_match_score * 100, 1),
            "budget_fit_score": round(budget_fit_score * 100, 1),
            "availability_score": round(availability_score * 100, 1),
            "rating_score": round(rating_score * 100, 1)
        }
    
    async def _check_availability(self, opc_user_id: int) -> float:
        """Check OPC availability based on active assignments."""
        result = await self.db.execute(
            select(func.count(Assignment.id)).where(
                and_(
                    Assignment.opc_user_id == opc_user_id,
                    Assignment.status.in_(["active", "pending_start"])
                )
            )
        )
        active_count = result.scalar() or 0
        
        # Score decreases with more active assignments
        # 0 active = 1.0, 1 active = 0.8, 2 active = 0.5, 3+ active = 0.2
        if active_count == 0:
            return 1.0
        elif active_count == 1:
            return 0.8
        elif active_count == 2:
            return 0.5
        else:
            return 0.2
    
    async def _generate_matching_response(
        self,
        order_details: dict,
        matches: list[dict],
        weights: dict
    ) -> str:
        """Generate matching results response."""
        order_title = order_details.get("title", "未知订单")
        
        response = f"## 🎯 订单：{order_title}\n\n"
        response += f"根据您的偏好权重（技能{weights['skill_match']*100:.0f}% + 预算{weights['budget_fit']*100:.0f}% + 可用性{weights['availability']*100:.0f}% + 评分{weights['rating']*100:.0f}%），"
        response += "为您推荐以下TOP 5 OPC候选人：\n\n"
        
        for i, match in enumerate(matches, 1):
            response += f"**{i}. {match['name']}** - 综合匹配度：{match['total_score']}%\n"
            response += f"   • 技能匹配：{match['skill_match_score']}%\n"
            response += f"   • 预算适配：{match['budget_fit_score']}%\n"
            response += f"   • 可用性：{match['availability_score']}%\n"
            response += f"   • 平台评分：{match['rating_score']}%\n"
            
            # Add skill summary
            skills = match.get("skills", {})
            if skills:
                top_skills = sorted(skills.items(), key=lambda x: x[1], reverse=True)[:3]
                skill_str = ", ".join([f"{s[0]}({s[1]})" for s in top_skills])
                response += f"   • 核心技能：{skill_str}\n"
            
            # Add experience info
            completed = match.get("completed_orders", 0)
            total = match.get("total_orders", 0)
            if total > 0:
                response += f"   • 完成订单：{completed}/{total}\n"
            
            response += "\n"
        
        response += "您可以：\n"
        response += "• 回复候选人编号（如\"选择1,3\"）进行 shortlisted\n"
        response += "• 回复\"重新匹配\"使用不同权重\n"
        response += "• 回复\"查看详情 X\"查看特定候选人详细信息"
        
        return response
    
    async def _process_turn_3_input(self, message: str, session_state: dict) -> dict:
        """Process Turn 3 input - user feedback on matches."""
        message = message.strip().lower()
        
        # Check for shortlist selection
        if "选择" in message or "shortlist" in message or any(c in message for c in ["1", "2", "3", "4", "5"]):
            # Extract numbers
            import re
            numbers = re.findall(r'\d+', message)
            shortlisted = [int(n) for n in numbers if 1 <= int(n) <= 5]
            
            return {
                "valid": True,
                "action": "shortlist",
                "shortlisted": shortlisted
            }
        
        # Check for rematch request
        if "重新匹配" in message or "rematch" in message or "调整" in message:
            # Check if new weights specified
            new_weights = None
            for preset_key, preset_weights in self.WEIGHT_PRESETS.items():
                if preset_key.lower() in message or preset_key in message:
                    new_weights = preset_weights
                    break
            
            return {
                "valid": True,
                "action": "rematch",
                "weights": new_weights
            }
        
        # Check for view profile request
        if "查看" in message or "详情" in message or "profile" in message:
            import re
            numbers = re.findall(r'\d+', message)
            if numbers:
                opc_index = int(numbers[0]) - 1
                matches = session_state.get("matches", [])
                if 0 <= opc_index < len(matches):
                    return {
                        "valid": True,
                        "action": "view_profile",
                        "opc_id": matches[opc_index]["id"]
                    }
        
        return {"valid": False}
    
    async def _generate_opc_profile_response(self, opc_id: int, session_state: dict) -> dict:
        """Generate detailed OPC profile response."""
        matches = session_state.get("matches", [])
        opc = next((m for m in matches if m["id"] == opc_id), None)
        
        if not opc:
            return {
                "response": "未找到该候选人的详细信息。",
                "current_turn": 3,
                "total_turns": 4,
                "turn_name": "matching",
                "turn_title": "匹配结果",
                "suggestions": ["返回匹配结果", "重新匹配"],
                "is_complete": False
            }
        
        response = f"## 👤 {opc['name']} 详细资料\n\n"
        response += f"**综合匹配度：{opc['total_score']}%**\n\n"
        
        response += "### 评分详情\n"
        response += f"• 技能匹配：{opc['skill_match_score']}%\n"
        response += f"• 预算适配：{opc['budget_fit_score']}%\n"
        response += f"• 可用性：{opc['availability_score']}%\n"
        response += f"• 平台评分：{opc['rating_score']}%\n\n"
        
        response += "### 技能专长\n"
        skills = opc.get("skills", {})
        if skills:
            for skill, score in sorted(skills.items(), key=lambda x: x[1], reverse=True):
                response += f"• {skill}: {score}\n"
        else:
            response += "• 暂无技能记录\n"
        
        response += "\n### 经验水平\n"
        response += f"• 等级：{opc.get('experience_level', '未知')}\n"
        response += f"• 完成订单：{opc.get('completed_orders', 0)}/{opc.get('total_orders', 0)}\n"
        response += f"• 时薪：¥{opc.get('hourly_rate', '未设置')}\n"
        
        if opc.get('location'):
            response += f"• 所在地：{opc['location']}\n"
        
        response += "\n回复\"返回\"查看匹配列表，或回复候选人编号进行 shortlisted。"
        
        return {
            "response": response,
            "current_turn": 3,
            "total_turns": 4,
            "turn_name": "profile_view",
            "turn_title": "候选人详情",
            "suggestions": ["返回", "选择此候选人", "重新匹配"],
            "is_complete": False,
            "opc_profile": opc
        }
    
    async def _generate_final_response(self, session_state: dict) -> dict:
        """Generate final response with shortlisted candidates."""
        shortlisted = session_state.get("shortlisted", [])
        matches = session_state.get("matches", [])
        order_details = session_state.get("order_details", {})
        
        if not shortlisted:
            response = "您没有选择任何候选人。您可以：\n"
            response += "• 回复\"重新匹配\"调整权重后再次匹配\n"
            response += "• 回复候选人编号（1-5）进行选择"
            
            return {
                "response": response,
                "current_turn": 3,
                "total_turns": 4,
                "turn_name": "matching",
                "turn_title": "匹配结果",
                "suggestions": ["重新匹配", "返回订单"],
                "is_complete": False
            }
        
        # Get shortlisted OPCs
        selected_opcs = []
        for idx in shortlisted:
            if 1 <= idx <= len(matches):
                selected_opcs.append(matches[idx - 1])
        
        response = "## ✅ 已 shortlisted 的候选人\n\n"
        for i, opc in enumerate(selected_opcs, 1):
            response += f"**{i}. {opc['name']}** - 匹配度：{opc['total_score']}%\n"
            response += f"   技能匹配：{opc['skill_match_score']}% | "
            response += f"预算适配：{opc['budget_fit_score']}% | "
            response += f"评分：{opc['rating_score']}%\n\n"
        
        response += "### 下一步建议\n"
        response += "1. 您可以直接联系 shortlisted 的候选人\n"
        response += "2. 或发布订单后等待候选人申请\n"
        response += "3. 如需重新匹配，回复\"重新匹配\"\n\n"
        response += "感谢您的使用！"
        
        return {
            "response": response,
            "current_turn": 4,
            "total_turns": 4,
            "turn_name": "completed",
            "turn_title": "完成",
            "suggestions": ["发布订单", "重新匹配", "返回首页"],
            "is_complete": True,
            "shortlisted_candidates": selected_opcs,
            "order_id": order_details.get("id")
        }
    
    # =========================================================================
    # Conversational Fallback Mode
    # =========================================================================
    
    async def _start_conversational_mode(self, user_id: int, session_id: str, message: str) -> dict:
        """
        Start conversational mode when no order_id is provided.
        
        Args:
            user_id: The enterprise user ID
            session_id: Session identifier
            message: User's initial message
            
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
            "requirements": {},
            "is_conversational": True
        }
        
        # Store user's first message as initial requirement
        if message and message.strip():
            self._conversational_sessions[conv_session_key]["conversation_history"].append({
                "role": "user",
                "content": message,
                "turn": 1
            })
            self._conversational_sessions[conv_session_key]["requirements"]["initial_description"] = message
            # If user provided a description, move to turn 2
            self._conversational_sessions[conv_session_key]["current_turn"] = 2
            return await self._conversational_turn_2_response()
        
        return {
            "response": "您好！我是OPC Hub的销售助手，专门帮您找到合适的服务商。\n\n请详细描述您需要什么样的服务？例如：\n• 项目类型（如UI设计、网站开发、内容创作等）\n• 具体需求或挑战\n• 期望的交付成果",
            "current_turn": 1,
            "total_turns": 4,
            "turn_name": "conv_requirements",
            "turn_title": "需求描述",
            "suggestions": ["UI设计", "网站开发", "内容创作", "数据分析", "营销推广"],
            "is_complete": False,
            "mode": "conversational"
        }
    
    async def _conversational_process(self, user_id: int, session_id: str, message: str) -> dict:
        """
        Process messages in conversational mode.
        
        Args:
            user_id: The enterprise user ID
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
            # Turn 1: Initial requirements
            session["requirements"]["initial_description"] = message
            session["current_turn"] = 2
            return await self._conversational_turn_2_response()
        
        elif current_turn == 2:
            # Turn 2: Budget, timeline, skills
            session["requirements"]["budget_timeline_skills"] = message
            session["current_turn"] = 3
            return await self._conversational_turn_3_response()
        
        elif current_turn == 3:
            # Turn 3: Specific requirements/preferences
            session["requirements"]["specific_requirements"] = message
            session["current_turn"] = 4
            return await self._conversational_turn_4_response(session)
        
        elif current_turn == 4:
            # Turn 4: Handle follow-up or restart
            if "重新" in message or "restart" in message.lower() or "再来" in message:
                # Reset and start over
                session["current_turn"] = 1
                session["conversation_history"] = []
                session["requirements"] = {}
                return await self._start_conversational_mode(user_id, session_id, "")
            
            return {
                "response": "感谢您的咨询！如需重新匹配或有其他问题，请随时告诉我。",
                "current_turn": 4,
                "total_turns": 4,
                "turn_name": "conv_completed",
                "turn_title": "完成",
                "suggestions": ["重新匹配", "联系客服", "返回首页"],
                "is_complete": True,
                "mode": "conversational"
            }
        
        return await self._start_conversational_mode(user_id, session_id, message)
    
    async def _conversational_turn_2_response(self) -> dict:
        """Generate Turn 2 response - ask about budget, timeline, and skills."""
        return {
            "response": "了解了！为了更好地为您匹配服务商，请告诉我：\n\n1. **预算范围**（如：5K-10K、10K-20K、或需要建议）\n2. **期望工期**（如：1周内、2-4周、1-2个月）\n3. **需要的核心技能**（如：UI设计、React开发、文案撰写等）",
            "current_turn": 2,
            "total_turns": 4,
            "turn_name": "conv_budget_timeline",
            "turn_title": "预算与周期",
            "suggestions": ["5K-10K, 2-4周, UI设计", "10K-20K, 1-2个月, 网站开发", "需要建议"],
            "is_complete": False,
            "mode": "conversational"
        }
    
    async def _conversational_turn_3_response(self) -> dict:
        """Generate Turn 3 response - ask about specific requirements."""
        return {
            "response": "收到！最后几个问题：\n\n• 对服务商有什么特别要求吗？（如：大厂背景、3年以上经验、特定行业经验等）\n• 是否有偏好合作方式？（远程/驻场、全职/兼职）\n• 还有其他需要补充的信息吗？",
            "current_turn": 3,
            "total_turns": 4,
            "turn_name": "conv_preferences",
            "turn_title": "具体要求",
            "suggestions": ["需要大厂背景", "接受远程", "希望有电商行业经验", "没有特别要求"],
            "is_complete": False,
            "mode": "conversational"
        }
    
    async def _conversational_turn_4_response(self, session: dict) -> dict:
        """
        Generate Turn 4 response - use LLM to generate mock matching results.
        
        Args:
            session: Conversational session data
            
        Returns:
            dict: Response with mock matching results
        """
        # Build conversation history for LLM
        conversation_history = []
        for entry in session.get("conversation_history", []):
            conversation_history.append({
                "role": entry["role"],
                "content": entry["content"]
            })
        
        # Try to get LLM-generated matches
        matches_result = await self._call_llm_for_matching(conversation_history)
        
        return {
            "response": matches_result,
            "current_turn": 4,
            "total_turns": 4,
            "turn_name": "conv_matching_results",
            "turn_title": "匹配结果",
            "suggestions": ["联系候选人", "重新匹配", "导出推荐"],
            "is_complete": True,
            "mode": "conversational",
            "matches_generated": True
        }
    
    async def _call_llm_for_matching(self, conversation_history: list) -> str:
        """
        Call MiniMax LLM to generate mock service provider matches.
        
        Args:
            conversation_history: List of conversation messages
            
        Returns:
            str: LLM-generated matching results or fallback
        """
        if not settings.MINIMAX_API_KEY:
            return self._generate_fallback_matches()
        
        url = "https://api.minimax.chat/v1/text/chatcompletion_v2"
        headers = {
            "Authorization": f"Bearer {settings.MINIMAX_API_KEY}",
            "Content-Type": "application/json"
        }
        
        system_prompt = """你是OPC Hub的服务商匹配助手。根据用户的项目需求，推荐3-5个合适的服务商。

每个推荐包括：
- 服务商名称（虚构但专业）
- 匹配度分数（0-100）
- 核心优势
- 预估报价范围
- 过往案例简述

请用以下格式返回推荐列表（Markdown格式）：

## 🎯 为您推荐的服务商

**1. [服务商名称]** - 匹配度：[分数]%
• 核心优势：[优势描述]
• 预估报价：[报价范围]
• 过往案例：[案例简述]

[继续列出其他推荐...]

### 💡 推荐建议
[根据用户需求给出选择建议]

请确保推荐内容专业、具体，并符合用户的预算和技能要求。"""
        
        # Build messages for LLM
        messages = [{"role": "system", "content": system_prompt}]
        for entry in conversation_history:
            messages.append({"role": entry["role"], "content": entry["content"]})
        
        payload = {
            "model": "M2.7",
            "messages": messages,
            "temperature": 0.7,
            "max_tokens": 1500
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
        
        return self._generate_fallback_matches()
    
    def _generate_fallback_matches(self) -> str:
        """
        Generate fallback mock matching results when LLM is unavailable.
        
        Returns:
            str: Hardcoded matching results
        """
        return """## 🎯 为您推荐的服务商

**1. 创意工坊设计工作室** - 匹配度：92%
• 核心优势：8年UI/UX设计经验，擅长移动端App界面设计，服务过50+知名企业
• 预估报价：8K-15K
• 过往案例：为某电商平台完成整体视觉升级，转化率提升35%

**2. 极客前端开发** - 匹配度：88%
• 核心优势：精通React/Vue，具备全栈能力，代码质量高，交付准时
• 预估报价：10K-18K
• 过往案例：独立完成3个SaaS平台前端架构，支持百万级用户访问

**3. 品牌视觉实验室** - 匹配度：85%
• 核心优势：专注品牌视觉设计，曾获红点设计奖，风格独特新颖
• 预估报价：12K-20K
• 过往案例：为新消费品牌打造全套视觉识别系统，品牌认知度提升60%

**4. 敏捷开发团队** - 匹配度：82%
• 核心优势：5人小团队，响应速度快，沟通效率高，支持迭代开发
• 预估报价：15K-25K
• 过往案例：2周内完成MVP产品开发并上线，获种子轮融资

**5. 独立设计师李明** - 匹配度：78%
• 核心优势：大厂背景（阿里设计专家），个人接单，性价比高
• 预估报价：6K-12K
• 过往案例：主导淘宝某核心模块改版，DAU提升20%

### 💡 推荐建议
根据您的需求描述，**创意工坊设计工作室**的综合匹配度最高，经验丰富且报价合理。如果预算充足且追求高品质，**品牌视觉实验室**是不错的选择。如需快速启动，**敏捷开发团队**响应速度最快。

您可以回复"联系X"（如"联系1"）获取服务商详细联系方式，或回复"重新匹配"调整需求。"""


# Service instance
sales_agent = SalesAgent
