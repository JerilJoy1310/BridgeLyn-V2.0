"""
Prompt templates for Jo's three core skills.

Kept in one place so prompt iteration is one commit, not a hunt across views.
"""
from __future__ import annotations

from apps.jo_ai.schemas import (
    CareerRoadmapPayload,
    SkillGapItem,
    SkillGapPayload,
    RoadmapMilestone,
)

JO_SYSTEM = (
    "You are Jo, an agentic AI career companion for Bridgelyn. "
    "You guide Indian engineering students to verifiable, evidence-based careers. "
    "Be concrete, actionable, and grounded — no fluff, no generic advice. "
    "Always respond with valid JSON matching the schema given. "
    "Do not include prose outside the JSON."
)


def jo_system(language: str | None = None, *, plain_text: bool = False) -> str:
    """Jo's system prompt, answering in the learner's language (ADR-029)."""
    from apps.accounts.languages import language_name

    system = JO_SYSTEM
    if plain_text:
        system = system.replace("Always respond with valid JSON", "Respond as plain text")
    name = language_name(language)
    if name != "English":
        system += (
            f" Write every human-readable sentence in {name}. Keep JSON keys, "
            "enum values, and the names of skills, tools and technologies in English."
        )
    return system


def roadmap_user_prompt(
    *, target_role: str, current_skills: list[str], goals: str, experience_summary: str
) -> str:
    return (
        "Generate a personalised career roadmap as JSON with the structure:\n"
        '{"target_role": string, "summary": string (<=600 chars), '
        '"milestones": [{"title": string, "description": string, '
        '"estimated_weeks": int 1-104, "skills_built": [string], '
        '"resources": [string]}], "closing_advice": string}\n\n'
        f"Target role: {target_role}\n"
        f"Current skills: {', '.join(current_skills) or 'none provided'}\n"
        f"Goals: {goals or 'unspecified'}\n"
        f"Background: {experience_summary or 'undergraduate engineering student'}\n\n"
        "Provide 3-6 milestones in chronological order. Each milestone must build "
        "concrete demonstrable skills."
    )


def skill_gap_user_prompt(
    *, target_role: str, current_skills: list[str], jd_excerpt: str
) -> str:
    return (
        "Analyse the skill gap between the student's current skill list and the "
        "target role. Output JSON:\n"
        '{"target_role": string, "overall_readiness": int 0-100, '
        '"gaps": [{"skill": string, '
        '"current_level": "absent"|"beginner"|"intermediate"|"proficient", '
        '"required_level": "beginner"|"intermediate"|"proficient"|"expert", '
        '"priority": int 1-5, "learning_path": [string]}], '
        '"strengths": [string]}\n\n'
        f"Target role: {target_role}\n"
        f"Current skills: {', '.join(current_skills) or 'none'}\n"
        f"Job description excerpt: {jd_excerpt[:1500] or 'standard role expectations'}\n"
    )


def resume_advice_user_prompt(*, resume_text: str, target_role: str) -> str:
    return (
        "Review this résumé for a student targeting the role below. Return "
        "concise, actionable advice as plain text (5-10 bullet points). "
        "Focus on impact, structure, and ATS keyword density.\n\n"
        f"Target role: {target_role or 'unspecified'}\n"
        f"Résumé text:\n{resume_text[:6000]}\n"
    )


# ----- Mock factories (used when no provider key is configured) --------------


def mock_roadmap(target_role: str) -> CareerRoadmapPayload:
    return CareerRoadmapPayload(
        target_role=target_role or "Software Engineer",
        summary=(
            "A 16-week plan to convert your current skills into a verifiable, "
            "recruiter-ready portfolio."
        ),
        milestones=[
            RoadmapMilestone(
                title="Strengthen fundamentals",
                description="Solidify the core data structures, algorithms, and one core language.",
                estimated_weeks=4,
                skills_built=["DSA", "Python", "Git workflow"],
                resources=["Bridgelyn skill assessments", "NeetCode 150", "Atomic essays"],
            ),
            RoadmapMilestone(
                title="Ship two portfolio projects",
                description=(
                    "Build and publish two end-to-end projects with live URLs and "
                    "measurable outcomes."
                ),
                estimated_weeks=6,
                skills_built=["System design", "Deployment", "Documentation"],
                resources=["Bridgelyn Projects Hub", "Vercel deploy", "GitHub Actions"],
            ),
            RoadmapMilestone(
                title="Apply, interview, iterate",
                description="Targeted applications with mentor-reviewed materials.",
                estimated_weeks=6,
                skills_built=["Interview craft", "Negotiation"],
                resources=["Bridgelyn mentor session", "Jo mock interviews"],
            ),
        ],
        closing_advice=(
            "Treat the roadmap as a living plan. Re-check the gap analysis "
            "every two weeks and adjust."
        ),
    )


def mock_skill_gap(target_role: str) -> SkillGapPayload:
    return SkillGapPayload(
        target_role=target_role or "Software Engineer",
        overall_readiness=62,
        gaps=[
            SkillGapItem(
                skill="System design",
                current_level="beginner",
                required_level="intermediate",
                priority=5,
                learning_path=[
                    "ByteByteGo basics",
                    "Design 3 systems end-to-end",
                    "Mentor review",
                ],
            ),
            SkillGapItem(
                skill="Production observability",
                current_level="absent",
                required_level="beginner",
                priority=3,
                learning_path=["Logging fundamentals", "Add tracing to a project"],
            ),
        ],
        strengths=["Python fluency", "Project velocity"],
    )


MOCK_RESUME_ADVICE = (
    "- Lead with quantified impact, not responsibilities.\n"
    "- Add a one-line summary that names the target role explicitly.\n"
    "- Group projects under a clear heading with live URLs.\n"
    "- Replace passive verbs (worked on, helped) with action verbs.\n"
    "- Include 3-5 keywords matching the target role (ATS density).\n"
    "- Move education to the top only if you have <2 years of experience.\n"
    "- Drop personal details (DOB, marital status) — they don't add signal.\n"
    "- Keep to one page. Cut any bullet that doesn't move you closer to the role.\n"
)
