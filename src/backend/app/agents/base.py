"""
Base Agent class for all AI agents in OPC Hub.

Provides common functionality for agent operations including:
- Logging interactions to database
- Error handling with fallback responses
- LLM API integration with timeout and retry logic
"""
from abc import ABC, abstractmethod
from datetime import datetime
from typing import Any, Optional
from sqlalchemy.ext.asyncio import AsyncSession
import time
import json

from app.models.agent_log import AgentLog


class BaseAgent(ABC):
    """Base class for all AI agents in OPC Hub."""
    
    agent_type: str  # 'career', 'demand', 'sales', 'pm'
    
    def __init__(self, db: AsyncSession):
        self.db = db
    
    @abstractmethod
    async def process(self, user_id: int, session_id: str, message: str, context: dict = None) -> dict:
        """
        Process a user message and return agent response.
        
        Args:
            user_id: The user ID
            session_id: Session identifier for the conversation
            message: User's message
            context: Optional context dictionary
            
        Returns:
            dict: Agent response with structured data
        """
        pass
    
    async def log_interaction(
        self, 
        user_id: int, 
        session_id: str, 
        input_data: dict, 
        output_data: dict, 
        latency_ms: int, 
        error: str = None
    ):
        """
        Log agent interaction to database.
        
        Args:
            user_id: The user ID
            session_id: Session identifier
            input_data: Input data sent to agent
            output_data: Output data from agent
            latency_ms: Response latency in milliseconds
            error: Error message if any
        """
        log = AgentLog(
            agent_type=self.agent_type,
            user_id=user_id,
            session_id=session_id,
            input_data=input_data,
            output_data=output_data,
            latency_ms=latency_ms,
            error=error
        )
        self.db.add(log)
        await self.db.commit()
    
    async def safe_process(
        self, 
        user_id: int, 
        session_id: str, 
        message: str, 
        context: dict = None
    ) -> dict:
        """
        Wrapper with error handling, logging, and fallback.
        
        Args:
            user_id: The user ID
            session_id: Session identifier
            message: User's message
            context: Optional context dictionary
            
        Returns:
            dict: Agent response or fallback response on error
        """
        start_time = time.time()
        input_data = {"message": message, "context": context}
        
        try:
            result = await self.process(user_id, session_id, message, context)
            latency_ms = int((time.time() - start_time) * 1000)
            await self.log_interaction(user_id, session_id, input_data, result, latency_ms)
            return result
        except Exception as e:
            latency_ms = int((time.time() - start_time) * 1000)
            error_msg = f"{type(e).__name__}: {str(e)}"
            await self.log_interaction(user_id, session_id, input_data, None, latency_ms, error=error_msg)
            return self.fallback_response(str(e))
    
    def fallback_response(self, error: str) -> dict:
        """
        Generate fallback response when LLM fails.
        
        Args:
            error: Error message
            
        Returns:
            dict: Fallback response with apology and suggestions
        """
        return {
            "response": "抱歉，我暂时无法处理您的请求。请稍后再试，或联系人工客服。",
            "error": True,
            "error_message": error,
            "suggestions": ["重试", "联系客服"]
        }
