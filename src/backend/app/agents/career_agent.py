"""
Career Planning Agent for OPC Hub.

Manages a 5-stage assessment flow:
- Stage 1: Background (背景信息) — role, experience, education, industry
- Stage 2: Skills (技能评估) — technical skills, tools, soft skills
- Stage 3: Interests (兴趣探索) — work style, content vs data, team vs independent
- Stage 4: Goals (目标设定) — short-term, long-term, salary, willingness to learn
- Stage 5: Summary (总结建议) — generate skill radar, positioning, learning path

Uses a structured prompt-based approach with deterministic stage progression.
Falls back to rule-based report generation when LLM is unavailable.
"""
import uuid
from datetime import datetime
from typing import Any, Optional
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy import select
from sqlalchemy.orm.attributes import flag_modified
import httpx
import json

from app.agents.base import BaseAgent
from app.models.assessment import Assessment
from app.models.user_profile import UserProfile


class CareerAgent(BaseAgent):
    """
    Career Planning Agent for guiding users through career assessment.
    """
    agent_type = "career"
    
    STAGES = {
        1: {
            "name": "background",
            "title": "背景信息",
            "description": "了解您的职业背景",
            "questions": [
                {
                    "id": "role",
                    "text": "您目前的职业身份是？",
                    "options": ["在职员工", "自由职业者", "学生", "待业/转行中", "创业者"]
                },
                {
                    "id": "experience",
                    "text": "您的工作经验有多少年？",
                    "options": ["0-1年", "1-3年", "3-5年", "5-10年", "10年以上"]
                },
                {
                    "id": "education",
                    "text": "您的学历背景是？",
                    "options": ["高中及以下", "大专", "本科", "硕士", "博士"]
                },
                {
                    "id": "industry",
                    "text": "您所在的行业领域？",
                    "options": ["互联网/科技", "金融", "教育", "电商/零售", "制造业", "其他"]
                }
            ]
        },
        2: {
            "name": "skills",
            "title": "技能评估",
            "description": "评估您的数字营销技能",
            "questions": [
                {
                    "id": "technical_skills",
                    "text": "您在以下数字营销技能中，哪些是您擅长的？（可多选）",
                    "options": ["SEO优化", "社交媒体运营", "内容创作", "数据分析", "广告投放", "邮件营销"],
                    "multiple": True
                },
                {
                    "id": "tools",
                    "text": "您熟悉哪些工具？（可多选）",
                    "options": ["Google Analytics", "百度统计", "Photoshop/Canva", "Excel/数据工具", "CMS系统", "广告平台"],
                    "multiple": True
                },
                {
                    "id": "soft_skills",
                    "text": "您的软技能优势是？（选2-3个）",
                    "options": ["沟通表达", "项目管理", "创意思维", "数据思维", "团队协作", "客户服务"],
                    "multiple": True
                }
            ]
        },
        3: {
            "name": "interests",
            "title": "兴趣探索",
            "description": "了解您的工作偏好",
            "questions": [
                {
                    "id": "work_style",
                    "text": "您更喜欢哪种工作方式？",
                    "options": ["创意内容制作", "数据分析与优化", "策略规划", "客户沟通", "技术实现"]
                },
                {
                    "id": "work_preference",
                    "text": "您更倾向于？",
                    "options": ["独立工作，自主安排", "团队协作，分工明确", "灵活组合，看项目需求"]
                },
                {
                    "id": "learning_interest",
                    "text": "您最想深入学习的领域？",
                    "options": ["社交媒体营销", "搜索引擎优化", "内容营销策略", "数字广告投放", "数据分析与洞察"]
                }
            ]
        },
        4: {
            "name": "goals",
            "title": "目标设定",
            "description": "明确您的职业目标",
            "questions": [
                {
                    "id": "short_term_goal",
                    "text": "您未来6-12个月的目标是？",
                    "options": ["找到数字营销工作", "提升现有技能", "开始接单赚钱", "转行进入数字营销", "建立个人品牌"]
                },
                {
                    "id": "salary_expectation",
                    "text": "您期望的月收入范围？",
                    "options": ["5K-8K", "8K-12K", "12K-18K", "18K-25K", "25K以上"]
                },
                {
                    "id": "learning_time",
                    "text": "您愿意投入多少时间学习？",
                    "options": ["每天1-2小时", "每天2-4小时", "全职学习", "周末集中学习"]
                }
            ]
        },
        5: {
            "name": "summary",
            "title": "总结建议",
            "description": "生成您的职业规划报告",
            "generate_report": True
        }
    }
    
    # Skill mapping for radar calculation
    SKILL_MAP = {
        "SEO优化": {"technical": 20, "analytical": 15, "creative": 5},
        "社交媒体运营": {"creative": 15, "communication": 15, "technical": 5},
        "内容创作": {"creative": 20, "communication": 10, "technical": 5},
        "数据分析": {"analytical": 20, "technical": 10, "creative": 5},
        "广告投放": {"technical": 15, "analytical": 15, "creative": 5},
        "邮件营销": {"communication": 15, "technical": 10, "analytical": 10},
        "Google Analytics": {"analytical": 15, "technical": 10},
        "百度统计": {"analytical": 15, "technical": 10},
        "Photoshop/Canva": {"creative": 15, "technical": 10},
        "Excel/数据工具": {"analytical": 15, "technical": 10},
        "CMS系统": {"technical": 15, "creative": 5},
        "广告平台": {"technical": 15, "analytical": 10},
        "沟通表达": {"communication": 20, "leadership": 10},
        "项目管理": {"leadership": 15, "communication": 10, "analytical": 10},
        "创意思维": {"creative": 20, "communication": 10},
        "数据思维": {"analytical": 20, "technical": 10},
        "团队协作": {"communication": 15, "leadership": 10},
        "客户服务": {"communication": 20, "leadership": 5}
    }
    
    # Position mappings based on skill combinations
    POSITION_MAPPINGS = [
        {
            "name": "SEO专家",
            "description": "专注于搜索引擎优化，提升网站自然流量和排名",
            "required_skills": ["SEO优化", "数据分析"],
            "primary_dimensions": ["technical", "analytical"]
        },
        {
            "name": "内容营销专家",
            "description": "擅长创作优质内容，通过内容驱动用户增长和品牌传播",
            "required_skills": ["内容创作", "社交媒体运营"],
            "primary_dimensions": ["creative", "communication"]
        },
        {
            "name": "社交媒体经理",
            "description": "管理品牌社交媒体账号，策划和执行社交营销活动",
            "required_skills": ["社交媒体运营", "内容创作"],
            "primary_dimensions": ["creative", "communication"]
        },
        {
            "name": "数字广告优化师",
            "description": "专注于付费广告投放和效果优化，实现ROI最大化",
            "required_skills": ["广告投放", "数据分析"],
            "primary_dimensions": ["analytical", "technical"]
        },
        {
            "name": "数据分析师",
            "description": "深入分析营销数据，提供数据驱动的决策支持",
            "required_skills": ["数据分析", "Excel/数据工具"],
            "primary_dimensions": ["analytical", "technical"]
        },
        {
            "name": "全栈数字营销师",
            "description": "具备全面的数字营销技能，能够独立策划和执行营销项目",
            "required_skills": [],
            "primary_dimensions": ["technical", "creative", "analytical", "communication"],
            "min_score": 60
        }
    ]
    
    async def process(self, user_id: int, session_id: str, message: str, context: dict = None) -> dict:
        """
        Process a user message in the career assessment flow.
        
        Args:
            user_id: The user ID
            session_id: Session identifier
            message: User's message/answer
            context: Optional context with force_complete flag
            
        Returns:
            dict: Response with next question or final report
        """
        context = context or {}
        
        # 1. Load or create assessment
        assessment = await self._get_or_create_assessment(user_id, session_id)
        
        # 2. Determine current stage
        current_stage = assessment.current_stage
        
        # 3. Check if force complete
        if context.get("force_complete") and current_stage < 5:
            return await self._force_complete_assessment(assessment)
        
        # 4. If already complete, return report
        if assessment.status == "completed":
            return await self._get_completed_response(assessment)
        
        # 5. Initialize extracted_answers if needed (first interaction)
        if not assessment.extracted_answers:
            assessment.extracted_answers = {str(stage): {} for stage in range(1, 6)}
            await self.db.flush()

        # 6. Process the user's answer (except for "start" which is handled above)
        # Note: We always process answers - the stage progression is handled by checking completeness
        if message.lower() != "start":
            await self._process_stage_answer(assessment, message, current_stage)
        
        # 7. Check if stage is complete and advance
        stage_complete = self._is_stage_complete(assessment, current_stage)
        
        if stage_complete and current_stage < 5:
            current_stage += 1
            assessment.current_stage = current_stage
            await self.db.commit()
        
        # 8. If all stages complete (stage 5), generate report
        if current_stage == 5 and stage_complete:
            return await self._generate_and_save_report(assessment)
        
        # 9. Return next question
        return await self._generate_stage_response(assessment, current_stage)
    
    async def _get_or_create_assessment(self, user_id: int, session_id: str) -> Assessment:
        """
        Find existing assessment or create new one.
        
        Args:
            user_id: The user ID
            session_id: Session identifier
            
        Returns:
            Assessment: Existing or new assessment
        """
        result = await self.db.execute(
            select(Assessment).where(
                Assessment.user_id == user_id,
                Assessment.session_id == session_id
            )
        )
        assessment = result.scalar_one_or_none()
        
        if assessment:
            return assessment
        
        # Create new assessment
        assessment = Assessment(
            user_id=user_id,
            session_id=session_id,
            status="in_progress",
            current_stage=1,
            extracted_answers={str(stage): {} for stage in range(1, 6)},
            conversation_history=[]
        )
        self.db.add(assessment)
        await self.db.commit()
        await self.db.refresh(assessment)
        
        return assessment
    
    async def _process_stage_answer(self, assessment: Assessment, message: str, stage: int):
        """
        Process user answer for current stage.
        
        Args:
            assessment: The assessment object
            message: User's answer
            stage: Current stage number
        """
        stage_config = self.STAGES.get(stage, {})
        questions = stage_config.get("questions", [])
        
        # Find which question we're answering
        current_answers = assessment.extracted_answers.get(str(stage), {})
        if not current_answers:
            current_answers = {}
            
        question_index = len(current_answers)
        
        if question_index < len(questions):
            question = questions[question_index]
            question_id = question["id"]
            
            # Store the answer (use string key for JSON serialization compatibility)
            stage_key = str(stage)
            if stage_key not in assessment.extracted_answers:
                assessment.extracted_answers[stage_key] = {}
            assessment.extracted_answers[stage_key][question_id] = message
            
            # Flag the JSON field as modified so SQLAlchemy detects the change
            flag_modified(assessment, "extracted_answers")
            
            # Add to conversation history
            if assessment.conversation_history is None:
                assessment.conversation_history = []
            
            assessment.conversation_history.append({
                "role": "user",
                "message": message,
                "stage": stage,
                "question_id": question_id,
                "timestamp": datetime.utcnow().isoformat()
            })
            flag_modified(assessment, "conversation_history")
            
            await self.db.commit()
    
    def _is_stage_complete(self, assessment: Assessment, stage: int) -> bool:
        """
        Check if all questions in current stage are answered.
        
        Args:
            assessment: The assessment object
            stage: Current stage number
            
        Returns:
            bool: True if stage is complete
        """
        stage_config = self.STAGES.get(stage, {})
        questions = stage_config.get("questions", [])
        
        if not questions:
            return True  # Stage 5 has no questions
        
        stage_answers = assessment.extracted_answers.get(str(stage), {})
        if not stage_answers:
            stage_answers = assessment.extracted_answers.get(stage, {})
        
        return len(stage_answers) >= len(questions)
    
    async def _generate_stage_response(self, assessment: Assessment, stage: int) -> dict:
        """
        Generate response with next question for current stage.
        
        Args:
            assessment: The assessment object
            stage: Current stage number
            
        Returns:
            dict: Response with question and suggestions
        """
        stage_config = self.STAGES.get(stage, {})
        questions = stage_config.get("questions", [])
        
        stage_answers = assessment.extracted_answers.get(str(stage), {})
        if not stage_answers:
            stage_answers = assessment.extracted_answers.get(stage, {})
        
        question_index = len(stage_answers)
        
        if question_index < len(questions):
            question = questions[question_index]
            
            # Generate welcome message for first question of stage
            if question_index == 0:
                welcome_msg = f"欢迎来到**{stage_config['title']}**阶段！{stage_config['description']}"
                response = f"{welcome_msg}\n\n{question['text']}"
            else:
                response = question["text"]
            
            return {
                "response": response,
                "current_stage": stage,
                "total_stages": 5,
                "stage_name": stage_config["name"],
                "stage_title": stage_config["title"],
                "suggestions": question.get("options", []),
                "is_complete": False,
                "report": None
            }
        
        # Stage complete, move to next
        return await self._generate_stage_response(assessment, stage + 1)
    
    async def _generate_and_save_report(self, assessment: Assessment) -> dict:
        """
        Generate final report and save to assessment.
        
        Args:
            assessment: The assessment object
            
        Returns:
            dict: Final report response
        """
        # Generate report
        report = await self._generate_report(assessment)
        
        # Update assessment
        assessment.results = report
        assessment.recommended_path = report.get("recommended_path")
        assessment.status = "completed"
        assessment.completed_at = datetime.utcnow()
        
        # Add completion to conversation history
        assessment.conversation_history.append({
            "role": "agent",
            "message": "评估完成，已生成职业规划报告",
            "stage": 5,
            "timestamp": datetime.utcnow().isoformat()
        })
        
        await self.db.commit()
        
        # Update user profile with assessment results
        await self._update_user_profile(assessment)
        
        return {
            "response": "恭喜！您的职业规划评估已完成。我已根据您的回答生成了个性化的职业规划报告。",
            "current_stage": 5,
            "total_stages": 5,
            "stage_name": "summary",
            "stage_title": "总结建议",
            "suggestions": ["查看详细报告", "开始课程学习", "探索订单大厅"],
            "is_complete": True,
            "report": report
        }
    
    async def _get_completed_response(self, assessment: Assessment) -> dict:
        """
        Get response for already completed assessment.
        
        Args:
            assessment: The assessment object
            
        Returns:
            dict: Response with existing report
        """
        return {
            "response": "您已完成职业规划评估。以下是您的评估报告：",
            "current_stage": 5,
            "total_stages": 5,
            "stage_name": "summary",
            "stage_title": "总结建议",
            "suggestions": ["查看详细报告", "开始课程学习", "探索订单大厅"],
            "is_complete": True,
            "report": assessment.results
        }
    
    async def _force_complete_assessment(self, assessment: Assessment) -> dict:
        """
        Force complete assessment with available data.
        
        Args:
            assessment: The assessment object
            
        Returns:
            dict: Final report response
        """
        # Fill in missing stages with defaults (use string keys for consistency)
        for stage in range(1, 5):
            stage_key = str(stage)
            if stage_key not in assessment.extracted_answers:
                assessment.extracted_answers[stage_key] = {}
            
            stage_config = self.STAGES.get(stage, {})
            questions = stage_config.get("questions", [])
            
            for question in questions:
                if question["id"] not in assessment.extracted_answers.get(stage_key, {}):
                    if stage_key not in assessment.extracted_answers:
                        assessment.extracted_answers[stage_key] = {}
                    assessment.extracted_answers[stage_key][question["id"]] = "未回答"
        
        # Flag the JSON field as modified
        flag_modified(assessment, "extracted_answers")
        
        assessment.current_stage = 5
        await self.db.commit()
        
        return await self._generate_and_save_report(assessment)
    
    async def _generate_report(self, assessment: Assessment) -> dict:
        """
        Generate skill radar, positioning, and learning path.
        
        Args:
            assessment: The assessment object
            
        Returns:
            dict: Complete assessment report
        """
        # Try LLM first
        llm_report = await self._generate_report_with_llm(assessment)
        if llm_report:
            return llm_report
        
        # Fallback to rule-based
        return self._generate_report_fallback(assessment.extracted_answers)
    
    async def _generate_report_with_llm(self, assessment: Assessment) -> Optional[dict]:
        """
        Generate report using MiniMax LLM.
        
        Args:
            assessment: The assessment object
            
        Returns:
            Optional[dict]: Report from LLM or None if failed
        """
        system_prompt = """你是一位专业的职业规划顾问，擅长数字营销领域。请根据用户的评估回答，生成一份详细的职业规划报告。

报告需要包含以下JSON格式的内容：
{
    "skill_radar": {
        "technical": 0-100,
        "creative": 0-100,
        "analytical": 0-100,
        "communication": 0-100,
        "leadership": 0-100
    },
    "positioning": "职业定位名称",
    "positioning_description": "定位描述（50-100字）",
    "match_score": 0-100,
    "career_options": [
        {"title": "职位名称", "description": "职位描述", "match": 0-100},
        ...
    ],
    "recommended_path": {
        "title": "学习路径名称",
        "stages": [
            {"name": "阶段名称", "duration": "预计时间", "courses": ["课程1", "课程2"]},
            ...
        ]
    },
    "summary": "总结建议（100-150字）"
}

请确保：
1. 所有数值在合理范围内
2. 职业定位要具体且符合数字营销领域
3. 学习路径要实用且可执行
4. 只返回JSON格式，不要其他文字"""
        
        user_prompt = f"请根据以下评估回答生成职业规划报告：\n\n{json.dumps(assessment.extracted_answers, ensure_ascii=False, indent=2)}"
        
        try:
            response = await self._call_llm(system_prompt, user_prompt)
            if response:
                # Extract JSON from response
                import re
                json_match = re.search(r'\{.*\}', response, re.DOTALL)
                if json_match:
                    report = json.loads(json_match.group())
                    return report
        except Exception:
            pass
        
        return None
    
    def _generate_report_fallback(self, extracted_answers: dict) -> dict:
        """
        Rule-based report generation when LLM is unavailable.
        
        Args:
            extracted_answers: Structured answers from all stages
            
        Returns:
            dict: Generated report
        """
        # Initialize radar scores
        radar = {
            "technical": 40,
            "creative": 40,
            "analytical": 40,
            "communication": 40,
            "leadership": 35
        }
        
        # Collect all selected skills
        all_skills = []
        for stage_num, answers in extracted_answers.items():
            if isinstance(answers, dict):
                for question_id, answer in answers.items():
                    if "skill" in question_id or question_id in ["technical_skills", "tools", "soft_skills"]:
                        if isinstance(answer, list):
                            all_skills.extend(answer)
                        elif isinstance(answer, str):
                            # Parse comma-separated or check against options
                            for skill in self.SKILL_MAP.keys():
                                if skill in answer:
                                    all_skills.append(skill)
        
        # Calculate radar scores based on skills
        for skill in all_skills:
            if skill in self.SKILL_MAP:
                for dimension, score in self.SKILL_MAP[skill].items():
                    radar[dimension] = min(100, radar.get(dimension, 40) + score)
        
        # Determine positioning based on highest dimensions
        sorted_dimensions = sorted(radar.items(), key=lambda x: x[1], reverse=True)
        top_dimensions = [d[0] for d in sorted_dimensions[:2]]
        
        # Find best matching position
        best_position = None
        best_match_score = 0
        
        for position in self.POSITION_MAPPINGS:
            match_score = 0
            
            # Check required skills
            if position.get("required_skills"):
                matched_skills = sum(1 for skill in position["required_skills"] if skill in all_skills)
                match_score += (matched_skills / len(position["required_skills"])) * 50
            
            # Check primary dimensions
            if position.get("primary_dimensions"):
                dimension_scores = sum(radar.get(d, 0) for d in position["primary_dimensions"])
                match_score += (dimension_scores / (len(position["primary_dimensions"]) * 100)) * 50
            
            # Check minimum score requirement
            if position.get("min_score") and max(radar.values()) < position["min_score"]:
                match_score = 0
            
            if match_score > best_match_score:
                best_match_score = match_score
                best_position = position
        
        if not best_position:
            best_position = self.POSITION_MAPPINGS[-1]  # Default to full-stack
        
        # Calculate overall match score
        overall_match = int(sum(radar.values()) / len(radar))
        
        # Generate career options
        career_options = [
            {
                "title": best_position["name"],
                "description": best_position["description"],
                "match": int(best_match_score)
            }
        ]
        
        # Add alternative options based on secondary dimensions
        for position in self.POSITION_MAPPINGS:
            if position["name"] != best_position["name"] and len(career_options) < 3:
                alt_match = 0
                if position.get("primary_dimensions"):
                    alt_match = sum(radar.get(d, 0) for d in position["primary_dimensions"])
                    alt_match = int((alt_match / (len(position["primary_dimensions"]) * 100)) * 100)
                
                if alt_match > 40:
                    career_options.append({
                        "title": position["name"],
                        "description": position["description"],
                        "match": alt_match
                    })
        
        # Generate learning path
        learning_path = self._generate_learning_path(best_position["name"], radar, all_skills)
        
        return {
            "skill_radar": radar,
            "positioning": best_position["name"],
            "positioning_description": best_position["description"],
            "match_score": overall_match,
            "career_options": career_options,
            "recommended_path": learning_path,
            "summary": f"根据您的评估结果，您在{top_dimensions[0]}和{top_dimensions[1]}方面表现突出，非常适合{best_position['name']}的发展方向。建议您按照推荐的学习路径系统提升技能。"
        }
    
    def _generate_learning_path(self, positioning: str, radar: dict, skills: list) -> dict:
        """
        Generate learning path based on positioning and current skills.
        
        Args:
            positioning: Career positioning
            radar: Skill radar scores
            skills: Current skills
            
        Returns:
            dict: Learning path with stages
        """
        # Define base paths for different positionings
        base_paths = {
            "SEO专家": {
                "foundation": ["数字营销基础", "SEO入门", "关键词研究"],
                "intermediate": ["技术SEO", "内容优化策略", "链接建设"],
                "advanced": ["SEO数据分析", "高级优化技巧", "SEO项目管理"]
            },
            "内容营销专家": {
                "foundation": ["内容营销基础", "文案写作", "受众分析"],
                "intermediate": ["内容策略规划", "SEO内容优化", "内容分发"],
                "advanced": ["内容数据分析", "高级内容策略", "内容团队管理"]
            },
            "社交媒体经理": {
                "foundation": ["社交媒体基础", "平台运营", "内容创作"],
                "intermediate": ["社交广告", "社群运营", "KOL合作"],
                "advanced": ["社交数据分析", "危机公关", "社交营销策略"]
            },
            "数字广告优化师": {
                "foundation": ["数字广告基础", "广告平台入门", "受众定位"],
                "intermediate": ["广告创意优化", "出价策略", "A/B测试"],
                "advanced": ["广告数据分析", "ROAS优化", "广告自动化"]
            },
            "数据分析师": {
                "foundation": ["数据分析基础", "Excel高级应用", "数据可视化"],
                "intermediate": ["SQL基础", "Google Analytics", "统计分析"],
                "advanced": ["Python数据分析", "机器学习入门", "数据驱动决策"]
            }
        }
        
        # Get base path or use default
        path_courses = base_paths.get(positioning, base_paths["内容营销专家"])
        
        # Adjust based on current skill level
        avg_score = sum(radar.values()) / len(radar)
        
        if avg_score < 50:
            start_stage = "foundation"
        elif avg_score < 70:
            start_stage = "intermediate"
        else:
            start_stage = "advanced"
        
        # Build stages
        stages = []
        
        if start_stage == "foundation":
            stages.append({
                "name": "基础阶段",
                "duration": "4-6周",
                "courses": path_courses["foundation"]
            })
            stages.append({
                "name": "进阶阶段",
                "duration": "6-8周",
                "courses": path_courses["intermediate"]
            })
            stages.append({
                "name": "高级阶段",
                "duration": "8-12周",
                "courses": path_courses["advanced"]
            })
        elif start_stage == "intermediate":
            stages.append({
                "name": "进阶阶段",
                "duration": "6-8周",
                "courses": path_courses["intermediate"]
            })
            stages.append({
                "name": "高级阶段",
                "duration": "8-12周",
                "courses": path_courses["advanced"]
            })
        else:
            stages.append({
                "name": "高级阶段",
                "duration": "8-12周",
                "courses": path_courses["advanced"]
            })
            stages.append({
                "name": "专家阶段",
                "duration": "持续学习",
                "courses": ["行业前沿趋势", "领导力培养", "商业思维"]
            })
        
        return {
            "title": f"{positioning}成长路径",
            "stages": stages
        }
    
    async def _update_user_profile(self, assessment: Assessment):
        """
        Update user profile with assessment results.
        
        Args:
            assessment: The completed assessment
        """
        result = await self.db.execute(
            select(UserProfile).where(UserProfile.user_id == assessment.user_id)
        )
        profile = result.scalar_one_or_none()
        
        if profile:
            profile.assessment_results = assessment.results
            profile.recommended_path = assessment.recommended_path
            
            # Update skills from assessment
            if assessment.results and "skill_radar" in assessment.results:
                radar = assessment.results["skill_radar"]
                profile.skills = {
                    "technical": radar.get("technical", 0),
                    "creative": radar.get("creative", 0),
                    "analytical": radar.get("analytical", 0),
                    "communication": radar.get("communication", 0),
                    "leadership": radar.get("leadership", 0)
                }
            
            # Update experience level based on match score
            if assessment.results and "match_score" in assessment.results:
                score = assessment.results["match_score"]
                if score >= 80:
                    profile.experience_level = "advanced"
                elif score >= 60:
                    profile.experience_level = "intermediate"
                else:
                    profile.experience_level = "beginner"
            
            await self.db.commit()
    
    async def _call_llm(self, system_prompt: str, user_prompt: str) -> Optional[str]:
        """
        Call MiniMax API for text generation.
        
        Args:
            system_prompt: System prompt for the LLM
            user_prompt: User prompt for the LLM
            
        Returns:
            Optional[str]: Generated text or None if failed
        """
        from app.core.config import settings
        
        if not settings.MINIMAX_API_KEY:
            # No API key configured, use fallback
            return None
        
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
            "max_tokens": 2000
        }
        
        async with httpx.AsyncClient(timeout=30.0) as client:
            try:
                response = await client.post(url, json=payload, headers=headers)
                response.raise_for_status()
                data = response.json()
                return data.get("choices", [{}])[0].get("message", {}).get("content", "")
            except Exception:
                return None  # Will trigger fallback


# Service instance
career_agent = CareerAgent
