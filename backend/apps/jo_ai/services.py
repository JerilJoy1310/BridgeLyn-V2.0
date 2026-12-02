"""Use-case orchestrators — call LLM, persist, return rich objects."""
from __future__ import annotations

from functools import partial

from django.contrib.auth import get_user_model

from core.ai import complete_structured, complete_text

from .models import CareerRoadmap, SkillGapReport
from .prompts import (
    MOCK_RESUME_ADVICE,
    jo_system,
    mock_roadmap,
    mock_skill_gap,
    resume_advice_user_prompt,
    roadmap_user_prompt,
    skill_gap_user_prompt,
)
from .schemas import CareerRoadmapPayload, SkillGapPayload

User = get_user_model()


def generate_career_roadmap(
    *,
    student,
    target_role: str,
    current_skills: list[str],
    goals: str = "",
    experience_summary: str = "",
    language: str = "en",
) -> CareerRoadmap:
    payload, response = complete_structured(
        schema=CareerRoadmapPayload,
        system=jo_system(language),
        user=roadmap_user_prompt(
            target_role=target_role,
            current_skills=current_skills,
            goals=goals,
            experience_summary=experience_summary,
        ),
        mock_factory=partial(mock_roadmap, target_role),
    )
    return CareerRoadmap.objects.create(
        student=student,
        target_role=payload.target_role,
        payload=payload.model_dump(),
        model_used=response.model_used,
        mocked=response.mocked,
    )


def generate_skill_gap_report(
    *,
    student,
    target_role: str,
    current_skills: list[str],
    jd_excerpt: str = "",
    language: str = "en",
) -> SkillGapReport:
    payload, response = complete_structured(
        schema=SkillGapPayload,
        system=jo_system(language),
        user=skill_gap_user_prompt(
            target_role=target_role,
            current_skills=current_skills,
            jd_excerpt=jd_excerpt,
        ),
        mock_factory=partial(mock_skill_gap, target_role),
    )
    return SkillGapReport.objects.create(
        student=student,
        target_role=payload.target_role,
        overall_readiness=payload.overall_readiness,
        payload=payload.model_dump(),
        model_used=response.model_used,
        mocked=response.mocked,
    )


def generate_resume_advice(
    *,
    resume_text: str,
    target_role: str = "",
    language: str = "en",
) -> dict:
    response = complete_text(
        system=jo_system(language, plain_text=True),
        user=resume_advice_user_prompt(
            resume_text=resume_text,
            target_role=target_role,
        ),
        mock_response=MOCK_RESUME_ADVICE,
    )
    return {
        "advice": response.raw_text,
        "model_used": response.model_used,
        "mocked": response.mocked,
    }
