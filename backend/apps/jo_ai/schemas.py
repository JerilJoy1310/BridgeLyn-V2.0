"""
Pydantic schemas that constrain Jo's structured LLM output.

The LLM is instructed to return JSON matching these shapes. The wrapper
validates the response before persisting or returning to the client.
"""
from __future__ import annotations

from pydantic import BaseModel, Field


class RoadmapMilestone(BaseModel):
    title: str = Field(min_length=2, max_length=120)
    description: str = Field(max_length=600)
    estimated_weeks: int = Field(ge=1, le=104)
    skills_built: list[str] = Field(default_factory=list, max_length=10)
    resources: list[str] = Field(default_factory=list, max_length=10)


class CareerRoadmapPayload(BaseModel):
    target_role: str
    summary: str = Field(max_length=600)
    milestones: list[RoadmapMilestone] = Field(min_length=3, max_length=8)
    closing_advice: str = Field(max_length=500, default="")


class SkillGapItem(BaseModel):
    skill: str
    current_level: str = Field(description="absent | beginner | intermediate | proficient")
    required_level: str = Field(description="beginner | intermediate | proficient | expert")
    priority: int = Field(ge=1, le=5)
    learning_path: list[str] = Field(default_factory=list, max_length=6)


class SkillGapPayload(BaseModel):
    target_role: str
    overall_readiness: int = Field(ge=0, le=100)
    gaps: list[SkillGapItem] = Field(default_factory=list, max_length=20)
    strengths: list[str] = Field(default_factory=list, max_length=10)
