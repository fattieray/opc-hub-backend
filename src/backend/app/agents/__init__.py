"""
Agents package for AI agents.

This package contains all AI agents for OPC Hub:
- CareerAgent: Career planning and assessment
- DemandAgent: Service demand analysis
- SalesAgent: OPC-order matching and recommendations
- PMAgent: Project management and application review
"""
from app.agents.base import BaseAgent
from app.agents.career_agent import CareerAgent, career_agent
from app.agents.demand_agent import DemandAgent, demand_agent
from app.agents.sales_agent import SalesAgent, sales_agent
from app.agents.pm_agent import PMAgent, pm_agent
from app.agents.context_bus import SharedContext, context_bus

__all__ = [
    "BaseAgent",
    "CareerAgent",
    "career_agent",
    "DemandAgent",
    "demand_agent",
    "SalesAgent",
    "sales_agent",
    "PMAgent",
    "pm_agent",
    "SharedContext",
    "context_bus"
]