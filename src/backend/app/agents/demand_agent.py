"""
Demand Guidance Agent for OPC Hub.

Manages a 6-turn conversational flow to gather enterprise requirements
and produce a structured order specification.

Turn 1: Category Selection - Select project type
Turn 2: Project Description - Describe requirements
Turn 3: Budget Discussion - Set budget range
Turn 4: Timeline - Set project timeline
Turn 5: Skills Required - Select required skills
Turn 6: Confirmation - Review and confirm order

Group Buy Mode (7 turns):
Turn 1: Category/Topic selection - Select learning topic
Turn 2: Description - Describe learning needs
Turn 3: Target headcount - Select group size
Turn 4: Price expectation - Select price range
Turn 5: Instructor requirements - Select required skills
Turn 6: Deadline - Set group buy deadline
Turn 7: Confirmation - Review and confirm group buy
"""
import uuid
import json
import re
from datetime import datetime, timedelta
from typing import Any, Optional
from decimal import Decimal
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
import httpx

from app.agents.base import BaseAgent
from app.models.order import Order
from app.models.agent_log import AgentLog
from app.schemas.group_buy import GroupBuyCreate, PriceTier
from app.services.group_buy_service import GroupBuyService


class DemandAgent(BaseAgent):
    """
    Demand Guidance Agent for guiding enterprises through order creation.
    """
    agent_type = "demand"
    
    TURNS = {
        1: {"name": "category", "title": "选择项目类型"},
        2: {"name": "description", "title": "描述项目需求"},
        3: {"name": "budget", "title": "预算范围"},
        4: {"name": "timeline", "title": "项目周期"},
        5: {"name": "skills", "title": "技能要求"},
        6: {"name": "confirmation", "title": "确认需求"}
    }
    
    # Quick reply options for each turn (service mode)
    OPTIONS = {
        1: ["SEO优化", "社交媒体运营", "内容营销", "广告投放", "数据分析", "综合营销方案", "团购学习"],
        3: ["5K以下", "5K-10K", "10K-20K", "20K-50K", "50K以上", "需要建议"],
        4: ["1周内", "2-4周", "1-2个月", "3-6个月", "灵活安排"],
        5: ["SEO技术", "内容创作", "数据分析", "社媒运营", "广告投放", "视觉设计", "视频制作"],
        6: ["确认发布", "修改需求", "取消"]
    }
    
    # Group buy mode turns (7 turns)
    GROUP_BUY_TURNS = {
        1: {"name": "gb_topic", "title": "选择学习方向"},
        2: {"name": "gb_description", "title": "描述学习需求"},
        3: {"name": "gb_headcount", "title": "目标人数"},
        4: {"name": "gb_price", "title": "期望价格"},
        5: {"name": "gb_instructor", "title": "讲师要求"},
        6: {"name": "gb_deadline", "title": "拼团截止"},
        7: {"name": "gb_confirmation", "title": "确认发起"}
    }
    
    # Group buy mode options
    GROUP_BUY_OPTIONS = {
        1: ["SEO优化", "社交媒体运营", "内容营销", "数据分析", "品牌策划", "SEM竞价广告"],
        3: ["10人小班", "20人标准班", "50人大班"],
        4: ["100-200元/人", "200-300元/人", "300-500元/人", "500元以上/人"],
        5: ["实战经验丰富", "大厂背景", "认证讲师", "1对1辅导", "提供录播回放"],
        6: ["3天后", "1周后", "2周后", "1个月后"],
        7: ["确认发起", "修改需求", "取消"]
    }
    
    # Headcount mapping to target_members
    HEADCOUNT_MAP = {
        "10人小班": 10,
        "20人标准班": 20,
        "50人大班": 50
    }
    
    # Price expectation mapping (min, max) in CNY per person
    PRICE_EXPECTATION_MAP = {
        "100-200元/人": (100, 200),
        "200-300元/人": (200, 300),
        "300-500元/人": (300, 500),
        "500元以上/人": (500, 1000)
    }
    
    # Deadline mapping to days from now
    DEADLINE_MAP = {
        "3天后": 3,
        "1周后": 7,
        "2周后": 14,
        "1个月后": 30
    }
    
    # Budget mapping (min, max) in CNY
    BUDGET_MAP = {
        "5K以下": (0, 5000),
        "5K-10K": (5000, 10000),
        "10K-20K": (10000, 20000),
        "20K-50K": (20000, 50000),
        "50K以上": (50000, 100000),
        "需要建议": (0, 0),  # Will use LLM suggestion
    }
    
    # Timeline mapping to days
    TIMELINE_MAP = {
        "1周内": 7,
        "2-4周": 21,
        "1-2个月": 45,
        "3-6个月": 120,
        "灵活安排": 90,
    }
    
    async def process(self, user_id: int, session_id: str, message: str, context: dict = None) -> dict:
        """
        Process a user message in the demand guidance flow.
        
        Args:
            user_id: The user ID
            session_id: Session identifier
            message: User's message/answer
            context: Optional context
            
        Returns:
            dict: Response with next question or confirmation
        """
        context = context or {}
        
        # 1. Get or create session data
        session_data = await self._get_or_create_session(user_id, session_id)
        
        # 2. Determine current turn and mode
        current_turn = session_data.get("current_turn", 1)
        mode = session_data.get("mode", "service")
        
        # 3. Check if already confirmed
        if session_data.get("confirmed"):
            if mode == "group_buy":
                return {
                    "response": "您的团购已经确认并发起。您可以在团购详情页查看进度。",
                    "current_turn": 7,
                    "total_turns": 7,
                    "turn_name": "completed",
                    "turn_title": "已完成",
                    "suggestions": ["查看团购", "发起新团购"],
                    "is_complete": True,
                    "group_buy_id": session_data.get("group_buy_id"),
                    "structured_data": session_data
                }
            else:
                return {
                    "response": "您的需求已经确认并发布。您可以在订单大厅查看您的订单。",
                    "current_turn": 6,
                    "total_turns": 6,
                    "turn_name": "completed",
                    "turn_title": "已完成",
                    "suggestions": ["查看订单", "发布新需求"],
                    "is_complete": True,
                    "order_id": session_data.get("order_id"),
                    "structured_data": session_data
                }
        
        # 4. Process user input for current turn (if not first interaction)
        if session_data.get("has_started"):
            # Route to appropriate turn handler based on mode
            if mode == "group_buy":
                result = await self._process_turn_group_buy(current_turn, message, session_data)
            else:
                result = await self._process_turn(current_turn, message, session_data)
            
            # Check if user wants to cancel
            if result.get("action") == "cancel":
                return {
                    "response": "已取消需求发布。如需重新发布，请随时告诉我。",
                    "current_turn": current_turn,
                    "total_turns": 7 if mode == "group_buy" else 6,
                    "turn_name": "cancelled",
                    "turn_title": "已取消",
                    "suggestions": ["重新发布", "返回首页"],
                    "is_complete": True,
                    "structured_data": session_data
                }
            
            # Check if user wants to modify at confirmation stage
            if result.get("action") == "modify":
                session_data["current_turn"] = 1
                session_data["confirmed"] = False
                # Reset mode-specific fields when modifying
                if mode == "group_buy":
                    session_data["gb_topic"] = None
                    session_data["gb_headcount"] = None
                    session_data["gb_price_expectation"] = None
                    session_data["gb_deadline_days"] = None
                    session_data["gb_deadline_label"] = None
                await self._save_session(user_id, session_id, session_data)
                if mode == "group_buy":
                    return await self._generate_turn_response_group_buy(1, session_data)
                else:
                    return await self._generate_turn_response(1, session_data)
            
            # Check if confirmed and create order/group buy
            if result.get("action") == "confirm":
                if mode == "group_buy":
                    group_buy_id = await self._create_group_buy(user_id, session_data)
                    session_data["group_buy_id"] = group_buy_id
                    session_data["confirmed"] = True
                    await self._save_session(user_id, session_id, session_data)
                    
                    summary = await self._generate_summary_group_buy(session_data)
                    return {
                        "response": f"✅ 团购发起成功！\n\n{summary}\n\n团购编号：#{group_buy_id}\n\n您可以在团购详情页查看和管理您的团购。",
                        "current_turn": 7,
                        "total_turns": 7,
                        "turn_name": "completed",
                        "turn_title": "已完成",
                        "suggestions": ["查看团购", "发起新团购", "返回首页"],
                        "is_complete": True,
                        "group_buy_id": group_buy_id,
                        "structured_data": session_data
                    }
                else:
                    order_id = await self._create_order(user_id, session_data)
                    session_data["order_id"] = order_id
                    session_data["confirmed"] = True
                    await self._save_session(user_id, session_id, session_data)
                    
                    summary = await self._generate_summary(session_data)
                    return {
                        "response": f"✅ 需求发布成功！\n\n{summary}\n\n订单编号：#{order_id}\n\n您可以在订单大厅查看和管理您的订单。",
                        "current_turn": 6,
                        "total_turns": 6,
                        "turn_name": "completed",
                        "turn_title": "已完成",
                        "suggestions": ["查看订单", "发布新需求", "返回首页"],
                        "is_complete": True,
                        "order_id": order_id,
                        "structured_data": session_data
                    }
            
            # Advance to next turn if valid input
            if result.get("valid"):
                current_turn += 1
                session_data["current_turn"] = current_turn
                
                # Check if we need to switch to group buy mode after Turn 1
                if current_turn == 2 and mode == "service":
                    category = session_data.get("category")
                    if category == "团购学习":
                        session_data["mode"] = "group_buy"
                        mode = "group_buy"
                        # Reset to turn 1 for group buy flow
                        session_data["current_turn"] = 1
                        current_turn = 1
                
                await self._save_session(user_id, session_id, session_data)
        else:
            # First interaction - mark as started
            session_data["has_started"] = True
            await self._save_session(user_id, session_id, session_data)
        
        # 5. Return next turn question based on mode
        if mode == "group_buy":
            return await self._generate_turn_response_group_buy(current_turn, session_data)
        else:
            return await self._generate_turn_response(current_turn, session_data)
    
    async def _get_or_create_session(self, user_id: int, session_id: str) -> dict:
        """
        Get existing session data or create new one.
        
        Args:
            user_id: The user ID
            session_id: Session identifier
            
        Returns:
            dict: Session data
        """
        # Try to get from recent agent logs
        result = await self.db.execute(
            select(AgentLog).where(
                AgentLog.user_id == user_id,
                AgentLog.session_id == session_id,
                AgentLog.agent_type == self.agent_type
            ).order_by(AgentLog.created_at.desc())
        )
        log = result.scalar_one_or_none()
        
        if log and log.input_data and "session_data" in log.input_data:
            return log.input_data["session_data"]
        
        # Create new session data
        return {
            "current_turn": 1,
            "has_started": False,
            "mode": "service",  # 'service' or 'group_buy'
            "category": None,
            "description": None,
            "budget_min": None,
            "budget_max": None,
            "budget_label": None,
            "timeline_days": None,
            "timeline_label": None,
            "skills": [],
            "confirmed": False,
            "order_id": None,
            # Group buy specific fields
            "gb_topic": None,
            "gb_headcount": None,
            "gb_price_expectation": None,
            "gb_deadline_days": None,
            "gb_deadline_label": None,
            "group_buy_id": None
        }
    
    async def _save_session(self, user_id: int, session_id: str, session_data: dict):
        """
        Save session data to agent log.
        Note: The actual logging is handled by safe_process wrapper.
        This method is for internal state tracking if needed.
        """
        pass  # Session data is passed through context and logged by safe_process
    
    async def _process_turn(self, turn: int, message: str, session_data: dict) -> dict:
        """
        Process user input for a specific turn.
        
        Args:
            turn: Current turn number
            message: User's message
            session_data: Current session data
            
        Returns:
            dict: Processing result with valid flag and optional action
        """
        message = message.strip()
        
        if turn == 1:
            # Category selection
            valid_options = self.OPTIONS[1]
            if message in valid_options:
                session_data["category"] = message
                return {"valid": True}
            else:
                # Try to match free text to closest option
                for option in valid_options:
                    if option in message or message in option:
                        session_data["category"] = option
                        return {"valid": True}
                # If no match, accept as custom category
                session_data["category"] = message[:50]
                return {"valid": True}
        
        elif turn == 2:
            # Description - free text
            if len(message) < 10:
                return {
                    "valid": False,
                    "error": "请提供更详细的描述（至少10个字）"
                }
            session_data["description"] = message[:2000]  # Limit length
            return {"valid": True}
        
        elif turn == 3:
            # Budget selection
            valid_options = self.OPTIONS[3]
            if message in valid_options:
                budget_min, budget_max = self._map_budget(message)
                session_data["budget_min"] = budget_min
                session_data["budget_max"] = budget_max
                session_data["budget_label"] = message
                
                # If "need advice", try to get LLM suggestion
                if message == "需要建议":
                    suggested_budget = await self._suggest_budget(session_data)
                    if suggested_budget:
                        session_data["budget_min"] = suggested_budget[0]
                        session_data["budget_max"] = suggested_budget[1]
                
                return {"valid": True}
            else:
                # Try to parse free text budget
                parsed = self._parse_budget(message)
                if parsed:
                    session_data["budget_min"] = parsed[0]
                    session_data["budget_max"] = parsed[1]
                    session_data["budget_label"] = message
                    return {"valid": True}
                return {
                    "valid": False,
                    "error": "请选择预算范围或使用预设选项"
                }
        
        elif turn == 4:
            # Timeline selection
            valid_options = self.OPTIONS[4]
            if message in valid_options:
                timeline_days = self._map_timeline(message)
                session_data["timeline_days"] = timeline_days
                session_data["timeline_label"] = message
                return {"valid": True}
            else:
                # Try to parse free text timeline
                parsed = self._parse_timeline(message)
                if parsed:
                    session_data["timeline_days"] = parsed
                    session_data["timeline_label"] = message
                    return {"valid": True}
                return {
                    "valid": False,
                    "error": "请选择项目周期或使用预设选项"
                }
        
        elif turn == 5:
            # Skills selection (multi-select)
            valid_options = self.OPTIONS[5]
            
            # Parse multi-select (comma-separated or from multiple messages)
            selected_skills = []
            for option in valid_options:
                if option in message:
                    selected_skills.append(option)
            
            # If no preset matched but has content, treat as custom skills
            if not selected_skills and message:
                # Split by common separators
                custom_skills = re.split(r'[,，、\s]+', message)
                selected_skills = [s.strip() for s in custom_skills if s.strip()]
            
            if selected_skills:
                session_data["skills"] = selected_skills[:10]  # Limit to 10 skills
                return {"valid": True}
            else:
                return {
                    "valid": False,
                    "error": "请至少选择一项技能"
                }
        
        elif turn == 6:
            # Confirmation
            if message == "确认发布":
                return {"valid": True, "action": "confirm"}
            elif message == "修改需求":
                return {"valid": True, "action": "modify"}
            elif message == "取消":
                return {"valid": True, "action": "cancel"}
            else:
                # Handle variations
                if "确认" in message or "发布" in message or "确定" in message:
                    return {"valid": True, "action": "confirm"}
                elif "修改" in message or "更改" in message:
                    return {"valid": True, "action": "modify"}
                elif "取消" in message or "放弃" in message:
                    return {"valid": True, "action": "cancel"}
                return {
                    "valid": False,
                    "error": "请确认发布、修改需求或取消"
                }
        
        return {"valid": False, "error": "无法处理您的输入"}
    
    async def _process_turn_group_buy(self, turn: int, message: str, session_data: dict) -> dict:
        """
        Process user input for a group buy mode turn.
        
        Args:
            turn: Current turn number (1-7)
            message: User's message
            session_data: Current session data
            
        Returns:
            dict: Processing result with valid flag and optional action
        """
        message = message.strip()
        
        if turn == 1:
            # Topic selection for group buy
            valid_options = self.GROUP_BUY_OPTIONS[1]
            if message in valid_options:
                session_data["gb_topic"] = message
                session_data["category"] = message  # Also set category for consistency
                return {"valid": True}
            else:
                # Try to match free text to closest option
                for option in valid_options:
                    if option in message or message in option:
                        session_data["gb_topic"] = option
                        session_data["category"] = option
                        return {"valid": True}
                # If no match, accept as custom topic
                session_data["gb_topic"] = message[:50]
                session_data["category"] = message[:50]
                return {"valid": True}
        
        elif turn == 2:
            # Description - free text
            if len(message) < 5:
                return {
                    "valid": False,
                    "error": "请提供更详细的描述（至少5个字）"
                }
            session_data["description"] = message[:2000]
            return {"valid": True}
        
        elif turn == 3:
            # Headcount selection
            valid_options = self.GROUP_BUY_OPTIONS[3]
            if message in valid_options:
                session_data["gb_headcount"] = message
                return {"valid": True}
            else:
                # Try to parse number from text
                numbers = re.findall(r'\d+', message)
                if numbers:
                    num = int(numbers[0])
                    if num <= 15:
                        session_data["gb_headcount"] = "10人小班"
                    elif num <= 35:
                        session_data["gb_headcount"] = "20人标准班"
                    else:
                        session_data["gb_headcount"] = "50人大班"
                    return {"valid": True}
                return {
                    "valid": False,
                    "error": "请选择目标人数或使用预设选项"
                }
        
        elif turn == 4:
            # Price expectation selection
            valid_options = self.GROUP_BUY_OPTIONS[4]
            if message in valid_options:
                session_data["gb_price_expectation"] = message
                return {"valid": True}
            else:
                # Try to parse price from text
                numbers = re.findall(r'\d+', message)
                if len(numbers) >= 1:
                    price = int(numbers[0])
                    if price < 200:
                        session_data["gb_price_expectation"] = "100-200元/人"
                    elif price < 300:
                        session_data["gb_price_expectation"] = "200-300元/人"
                    elif price < 500:
                        session_data["gb_price_expectation"] = "300-500元/人"
                    else:
                        session_data["gb_price_expectation"] = "500元以上/人"
                    return {"valid": True}
                return {
                    "valid": False,
                    "error": "请选择期望价格区间"
                }
        
        elif turn == 5:
            # Instructor requirements (multi-select)
            valid_options = self.GROUP_BUY_OPTIONS[5]
            
            selected_skills = []
            for option in valid_options:
                if option in message:
                    selected_skills.append(option)
            
            # If no preset matched but has content, treat as custom requirements
            if not selected_skills and message:
                custom_skills = re.split(r'[,，、\s]+', message)
                selected_skills = [s.strip() for s in custom_skills if s.strip()]
            
            if selected_skills:
                session_data["skills"] = selected_skills[:10]
                return {"valid": True}
            else:
                return {
                    "valid": False,
                    "error": "请至少选择一项讲师要求"
                }
        
        elif turn == 6:
            # Deadline selection
            valid_options = self.GROUP_BUY_OPTIONS[6]
            if message in valid_options:
                session_data["gb_deadline_label"] = message
                session_data["gb_deadline_days"] = self.DEADLINE_MAP.get(message, 7)
                return {"valid": True}
            else:
                # Try to parse days from text
                numbers = re.findall(r'\d+', message)
                if numbers:
                    days = int(numbers[0])
                    if "周" in message:
                        days = days * 7
                    elif "月" in message:
                        days = days * 30
                    session_data["gb_deadline_days"] = days
                    session_data["gb_deadline_label"] = message
                    return {"valid": True}
                return {
                    "valid": False,
                    "error": "请选择拼团截止日期"
                }
        
        elif turn == 7:
            # Confirmation
            if message == "确认发起":
                return {"valid": True, "action": "confirm"}
            elif message == "修改需求":
                return {"valid": True, "action": "modify"}
            elif message == "取消":
                return {"valid": True, "action": "cancel"}
            else:
                # Handle variations
                if "确认" in message or "发起" in message or "确定" in message:
                    return {"valid": True, "action": "confirm"}
                elif "修改" in message or "更改" in message:
                    return {"valid": True, "action": "modify"}
                elif "取消" in message or "放弃" in message:
                    return {"valid": True, "action": "cancel"}
                return {
                    "valid": False,
                    "error": "请确认发起、修改需求或取消"
                }
        
        return {"valid": False, "error": "无法处理您的输入"}
    
    async def _generate_turn_response(self, turn: int, session_data: dict) -> dict:
        """
        Generate response for a specific turn.
        
        Args:
            turn: Current turn number
            session_data: Current session data
            
        Returns:
            dict: Response with question and suggestions
        """
        turn_config = self.TURNS.get(turn, {})
        turn_name = turn_config.get("name", "unknown")
        turn_title = turn_config.get("title", "未知")
        
        if turn == 1:
            response = "您好！我来帮您发布项目需求。首先，请选择项目类型："
            suggestions = self.OPTIONS[1]
        
        elif turn == 2:
            response = "请简要描述您的项目需求，包括：\n• 当前面临的挑战\n• 期望达成的目标\n• 目标受众"
            suggestions = []  # Free text input
        
        elif turn == 3:
            response = "您的预算范围是？"
            suggestions = self.OPTIONS[3]
        
        elif turn == 4:
            response = "期望的项目周期？"
            suggestions = self.OPTIONS[4]
        
        elif turn == 5:
            response = "您认为项目需要哪些关键技能？（可多选）"
            suggestions = self.OPTIONS[5]
        
        elif turn == 6:
            # Generate summary
            summary = await self._generate_summary(session_data)
            response = f"根据我们的对话，我为您整理了以下需求摘要：\n\n{summary}\n\n请确认发布，或告诉我需要修改的地方。"
            suggestions = self.OPTIONS[6]
        
        else:
            response = "感谢您的配合！"
            suggestions = []
        
        return {
            "response": response,
            "current_turn": turn,
            "total_turns": 6,
            "turn_name": turn_name,
            "turn_title": turn_title,
            "suggestions": suggestions,
            "is_complete": False,
            "structured_data": session_data
        }
    
    async def _generate_summary(self, session_data: dict) -> str:
        """
        Generate readable summary of gathered requirements.
        
        Args:
            session_data: Session data with all fields
            
        Returns:
            str: Formatted summary
        """
        lines = []
        
        # Category
        category = session_data.get("category")
        if category:
            lines.append(f"📋 项目类型：{category}")
        
        # Description
        description = session_data.get("description")
        if description:
            # Truncate if too long
            desc_display = description[:100] + "..." if len(description) > 100 else description
            lines.append(f"📝 需求描述：{desc_display}")
        
        # Budget
        budget_label = session_data.get("budget_label")
        budget_min = session_data.get("budget_min")
        budget_max = session_data.get("budget_max")
        if budget_label:
            if budget_label == "需要建议":
                lines.append(f"💰 预算范围：待建议")
            elif budget_min is not None and budget_max is not None:
                if budget_max >= 100000:
                    lines.append(f"💰 预算范围：{budget_label}")
                else:
                    lines.append(f"💰 预算范围：{budget_label}")
        
        # Timeline
        timeline_label = session_data.get("timeline_label")
        if timeline_label:
            lines.append(f"⏱️ 项目周期：{timeline_label}")
        
        # Skills
        skills = session_data.get("skills", [])
        if skills:
            skills_str = "、".join(skills)
            lines.append(f"🎯 技能要求：{skills_str}")
        
        return "\n".join(lines)
    
    async def _generate_turn_response_group_buy(self, turn: int, session_data: dict) -> dict:
        """
        Generate response for a group buy mode turn.
        
        Args:
            turn: Current turn number (1-7)
            session_data: Current session data
            
        Returns:
            dict: Response with question and suggestions
        """
        turn_config = self.GROUP_BUY_TURNS.get(turn, {})
        turn_name = turn_config.get("name", "unknown")
        turn_title = turn_config.get("title", "未知")
        
        if turn == 1:
            response = "想组团学什么方向？"
            suggestions = self.GROUP_BUY_OPTIONS[1]
        
        elif turn == 2:
            response = "请详细描述你想学什么，越具体越好"
            suggestions = []  # Free text input
        
        elif turn == 3:
            response = "希望多少人一起学？人越多价格越优惠"
            suggestions = self.GROUP_BUY_OPTIONS[3]
        
        elif turn == 4:
            response = "期望的价格区间？"
            suggestions = self.GROUP_BUY_OPTIONS[4]
        
        elif turn == 5:
            response = "希望老师具备哪些条件？（可多选）"
            suggestions = self.GROUP_BUY_OPTIONS[5]
        
        elif turn == 6:
            response = "拼团截止日期设为多久后？"
            suggestions = self.GROUP_BUY_OPTIONS[6]
        
        elif turn == 7:
            # Generate summary
            summary = await self._generate_summary_group_buy(session_data)
            response = f"根据我们的对话，我为您整理了以下团购信息：\n\n{summary}\n\n请确认发起团购，或告诉我需要修改的地方。"
            suggestions = self.GROUP_BUY_OPTIONS[7]
        
        else:
            response = "感谢您的配合！"
            suggestions = []
        
        return {
            "response": response,
            "current_turn": turn,
            "total_turns": 7,
            "turn_name": turn_name,
            "turn_title": turn_title,
            "suggestions": suggestions,
            "is_complete": False,
            "structured_data": session_data
        }
    
    async def _generate_summary_group_buy(self, session_data: dict) -> str:
        """
        Generate readable summary of group buy requirements.
        
        Args:
            session_data: Session data with all fields
            
        Returns:
            str: Formatted summary
        """
        lines = []
        
        # Topic
        gb_topic = session_data.get("gb_topic")
        if gb_topic:
            lines.append(f"📚 学习方向：{gb_topic}")
        
        # Description
        description = session_data.get("description")
        if description:
            desc_display = description[:100] + "..." if len(description) > 100 else description
            lines.append(f"📝 学习需求：{desc_display}")
        
        # Headcount
        gb_headcount = session_data.get("gb_headcount")
        if gb_headcount:
            lines.append(f"👥 目标人数：{gb_headcount}")
        
        # Price expectation
        gb_price = session_data.get("gb_price_expectation")
        if gb_price:
            lines.append(f"💰 期望价格：{gb_price}")
        
        # Instructor requirements
        skills = session_data.get("skills", [])
        if skills:
            skills_str = "、".join(skills)
            lines.append(f"🎯 讲师要求：{skills_str}")
        
        # Deadline
        gb_deadline = session_data.get("gb_deadline_label")
        if gb_deadline:
            lines.append(f"⏱️ 拼团截止：{gb_deadline}")
        
        return "\n".join(lines)
    
    async def _create_group_buy(self, user_id: int, session_data: dict) -> int:
        """
        Create GroupBuy record from structured group buy data.
        
        Args:
            user_id: The user ID (leader)
            session_data: Session data with all fields
            
        Returns:
            int: Created group buy ID
        """
        # Generate title from topic
        gb_topic = session_data.get("gb_topic", "")
        description = session_data.get("description", "")
        title = f"【团购学习】{gb_topic}"
        if description:
            desc_preview = description[:30] + "..." if len(description) > 30 else description
            title = f"【团购学习】{gb_topic} - {desc_preview}"
        
        # Map headcount to target_members
        headcount = session_data.get("gb_headcount", "20人标准班")
        target_members = self.HEADCOUNT_MAP.get(headcount, 20)
        
        # Generate price tiers based on headcount and price expectation
        price_expectation = session_data.get("gb_price_expectation", "200-300元/人")
        price_min, price_max = self.PRICE_EXPECTATION_MAP.get(price_expectation, (200, 300))
        
        # Create price tiers with volume discounts
        price_tiers = [
            PriceTier(count=10, price=price_max),
            PriceTier(count=20, price=price_min + (price_max - price_min) * 0.3),
            PriceTier(count=50, price=price_min)
        ]
        
        # Calculate deadline
        deadline_days = session_data.get("gb_deadline_days", 7)
        deadline = datetime.utcnow() + timedelta(days=deadline_days)
        
        # Get skills required
        skills_required = session_data.get("skills", [])
        
        # Create group buy data
        gb_data = GroupBuyCreate(
            title=title[:200],
            description=description,
            category=gb_topic,
            target_members=target_members,
            price_tiers=price_tiers,
            deadline=deadline,
            skills_required=skills_required
        )
        
        # Create group buy using service
        gb_service = GroupBuyService(self.db)
        group_buy = await gb_service.create_group_buy(leader_id=user_id, data=gb_data)
        
        return group_buy.id
    
    async def _create_order(self, user_id: int, session_data: dict) -> int:
        """
        Create Order record from structured demand data.
        
        Args:
            user_id: The enterprise user ID
            session_data: Session data with all fields
            
        Returns:
            int: Created order ID
        """
        # Generate title
        title = await self._generate_title(session_data)
        
        # Calculate deadline from timeline
        timeline_days = session_data.get("timeline_days") or 30
        deadline = datetime.utcnow() + timedelta(days=timeline_days)
        
        # Create order
        order = Order(
            enterprise_id=user_id,
            title=title,
            description=session_data.get("description"),
            category=session_data.get("category"),
            budget_min=Decimal(str(session_data.get("budget_min", 0))) if session_data.get("budget_min") is not None else None,
            budget_max=Decimal(str(session_data.get("budget_max", 0))) if session_data.get("budget_max") is not None else None,
            timeline_days=timeline_days,
            skills_required=session_data.get("skills", []),
            status="open",
            posted_at=datetime.utcnow(),
            deadline=deadline
        )
        
        self.db.add(order)
        await self.db.commit()
        await self.db.refresh(order)
        
        return order.id
    
    async def _generate_title(self, session_data: dict) -> str:
        """
        Generate order title from session data.
        Try LLM first, fallback to template.
        
        Args:
            session_data: Session data
            
        Returns:
            str: Generated title
        """
        category = session_data.get("category", "")
        description = session_data.get("description", "")
        
        # Try LLM generation
        llm_title = await self._generate_title_with_llm(category, description)
        if llm_title:
            return llm_title[:200]
        
        # Fallback template
        if category and description:
            desc_preview = description[:20] + "..." if len(description) > 20 else description
            return f"{category} - {desc_preview}"
        elif category:
            return f"{category}项目需求"
        else:
            return "数字营销项目需求"
    
    async def _generate_title_with_llm(self, category: str, description: str) -> Optional[str]:
        """
        Generate title using LLM.
        
        Args:
            category: Project category
            description: Project description
            
        Returns:
            Optional[str]: Generated title or None if failed
        """
        from app.core.config import settings
        
        if not settings.MINIMAX_API_KEY:
            return None
        
        system_prompt = """你是一个专业的项目标题生成助手。请根据项目类型和描述，生成一个简洁明了的项目标题（不超过30个字）。

要求：
1. 标题要概括项目的核心需求
2. 包含项目类型关键词
3. 简洁专业，吸引服务商
4. 只返回标题文字，不要其他内容"""
        
        user_prompt = f"项目类型：{category}\n项目描述：{description[:200]}\n\n请生成项目标题："
        
        try:
            url = "https://api.minimax.chat/v1/text/chatcompletion_v2"
            headers = {
                "Authorization": f"Bearer {settings.MINIMAX_API_KEY}",
                "Content-Type": "application/json"
            }
            payload = {
                "model": "M2.7",
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                "temperature": 0.7,
                "max_tokens": 100
            }
            
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.post(url, json=payload, headers=headers)
                response.raise_for_status()
                data = response.json()
                title = data.get("choices", [{}])[0].get("message", {}).get("content", "").strip()
                # Clean up title
                title = title.replace("标题：", "").replace("项目标题：", "").strip()
                return title if title else None
        except Exception:
            return None
    
    async def _suggest_budget(self, session_data: dict) -> Optional[tuple[float, float]]:
        """
        Suggest budget based on requirements using LLM.
        
        Args:
            session_data: Session data
            
        Returns:
            Optional[tuple]: (min, max) budget or None
        """
        from app.core.config import settings
        
        if not settings.MINIMAX_API_KEY:
            return None
        
        category = session_data.get("category", "")
        description = session_data.get("description", "")
        skills = session_data.get("skills", [])
        timeline = session_data.get("timeline_days", 30)
        
        system_prompt = """你是一个专业的项目预算评估助手。请根据项目信息，建议合理的预算范围（人民币）。

请只返回JSON格式：
{"min": 最低预算, "max": 最高预算}

预算参考标准：
- 简单项目（1-2周）：3K-8K
- 中等项目（1个月）：8K-20K
- 复杂项目（2-3个月）：20K-50K
- 大型项目（3个月以上）：50K+"""
        
        user_prompt = f"""项目类型：{category}
项目描述：{description[:300]}
所需技能：{", ".join(skills)}
项目周期：{timeline}天

请建议预算范围："""
        
        try:
            url = "https://api.minimax.chat/v1/text/chatcompletion_v2"
            headers = {
                "Authorization": f"Bearer {settings.MINIMAX_API_KEY}",
                "Content-Type": "application/json"
            }
            payload = {
                "model": "M2.7",
                "messages": [
                    {"role": "system", "content": system_prompt},
                    {"role": "user", "content": user_prompt}
                ],
                "temperature": 0.5,
                "max_tokens": 200
            }
            
            async with httpx.AsyncClient(timeout=10.0) as client:
                response = await client.post(url, json=payload, headers=headers)
                response.raise_for_status()
                data = response.json()
                content = data.get("choices", [{}])[0].get("message", {}).get("content", "")
                
                # Extract JSON
                json_match = re.search(r'\{[^}]+\}', content)
                if json_match:
                    budget_data = json.loads(json_match.group())
                    return (float(budget_data.get("min", 0)), float(budget_data.get("max", 0)))
        except Exception:
            pass
        
        return None
    
    def _map_budget(self, selection: str) -> tuple[float, float]:
        """
        Map budget selection to min/max values.
        
        Args:
            selection: Budget selection string
            
        Returns:
            tuple: (min, max) budget values
        """
        return self.BUDGET_MAP.get(selection, (0, 0))
    
    def _map_timeline(self, selection: str) -> int:
        """
        Map timeline selection to days.
        
        Args:
            selection: Timeline selection string
            
        Returns:
            int: Timeline in days
        """
        return self.TIMELINE_MAP.get(selection, 30)
    
    def _parse_budget(self, text: str) -> Optional[tuple[float, float]]:
        """
        Parse budget from free text.
        
        Args:
            text: User input text
            
        Returns:
            Optional[tuple]: (min, max) or None
        """
        # Extract numbers with K/万
        text = text.replace("K", "000").replace("k", "000")
        text = text.replace("万", "0000")
        
        # Find all numbers
        numbers = re.findall(r'\d+', text)
        if len(numbers) >= 2:
            return (float(numbers[0]), float(numbers[1]))
        elif len(numbers) == 1:
            val = float(numbers[0])
            return (val * 0.8, val * 1.2)
        
        return None
    
    def _parse_timeline(self, text: str) -> Optional[int]:
        """
        Parse timeline from free text.
        
        Args:
            text: User input text
            
        Returns:
            Optional[int]: Days or None
        """
        # Extract numbers
        numbers = re.findall(r'\d+', text)
        if not numbers:
            return None
        
        num = int(numbers[0])
        
        # Check for units
        if "周" in text or "week" in text.lower():
            return num * 7
        elif "月" in text or "month" in text.lower():
            return num * 30
        elif "天" in text or "日" in text or "day" in text.lower():
            return num
        
        # Default assumption based on magnitude
        if num <= 7:
            return num  # Assume days
        elif num <= 12:
            return num * 30  # Assume months
        else:
            return num  # Assume days


# Service instance
demand_agent = DemandAgent
