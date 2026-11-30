"""Recruiter AI screening (Phase 4).

Scores a job application against the job via the model-agnostic AI seam
(`core/ai`, ADR-005) — which transparently falls back to a deterministic mock
when no provider key is set, so screening is always demoable. The mock is
skill-overlap based so the score is meaningful, not random.
"""
from __future__ import annotations

from functools import partial

from pydantic import BaseModel, Field

from core.ai import complete_structured

from .models import JobApplication

SCREEN_SYSTEM = (
    "You are an expert technical recruiter. Screen the candidate against the job "
    "and return STRICT JSON with: score (0-100 integer), summary (<=600 chars), "
    "strengths (list), concerns (list), recommendation (one of: interview, maybe, pass)."
)


class ScreeningPayload(BaseModel):
    score: int = Field(ge=0, le=100)
    summary: str = Field(max_length=800)
    strengths: list[str] = Field(default_factory=list, max_length=8)
    concerns: list[str] = Field(default_factory=list, max_length=8)
    recommendation: str = Field(default="maybe")


def _applicant_skills(user) -> list[str]:
    profile = getattr(user, "student_profile", None)
    if profile and isinstance(profile.skills, list):
        return [str(s) for s in profile.skills]
    return []


def _user_prompt(*, job, applicant_name: str, cover_note: str, skills: list[str]) -> str:
    return (
        f"JOB\nTitle: {job.title}\nType: {job.employment_type} / {job.work_mode}\n"
        f"Required skills: {', '.join(job.skills) or 'unspecified'}\n"
        f"Min experience (yrs): {job.min_experience_years}\n"
        f"Description: {job.description or 'n/a'}\n\n"
        f"CANDIDATE\nName: {applicant_name or 'Candidate'}\n"
        f"Skills: {', '.join(skills) or 'none listed'}\n"
        f"Cover note: {cover_note or 'n/a'}\n\n"
        "Score the fit and return the JSON described in the system prompt."
    )


def _mock_screening(job, skills: list[str]) -> ScreeningPayload:
    job_skills = {s.lower() for s in job.skills}
    have = {s.lower() for s in skills}
    overlap = sorted(job_skills & have)
    missing = sorted(job_skills - have)
    if job_skills:
        score = 50 + min(45, round(len(overlap) / len(job_skills) * 45))
    else:
        score = 65
    recommendation = "interview" if score >= 75 else "maybe" if score >= 60 else "pass"
    return ScreeningPayload(
        score=score,
        summary=(
            f"Candidate matches {len(overlap)}/{len(job_skills) or 0} required skills"
            f"{' (' + ', '.join(overlap) + ')' if overlap else ''}."
            f"{' Gaps: ' + ', '.join(missing) + '.' if missing else ''}"
        ),
        strengths=[f"Knows {s}" for s in overlap] or ["Applied with a tailored note"],
        concerns=[f"No demonstrated {s}" for s in missing],
        recommendation=recommendation,
    )


def screen_application(application: JobApplication) -> JobApplication:
    """Run AI screening for an application and persist the score + detail."""
    job = application.job
    skills = _applicant_skills(application.applicant)
    payload, response = complete_structured(
        schema=ScreeningPayload,
        system=SCREEN_SYSTEM,
        user=_user_prompt(
            job=job,
            applicant_name=application.applicant.get_full_name(),
            cover_note=application.cover_note,
            skills=skills,
        ),
        mock_factory=partial(_mock_screening, job, skills),
    )
    application.ai_score = payload.score
    application.ai_summary = payload.summary
    application.ai_details = {
        "strengths": payload.strengths,
        "concerns": payload.concerns,
        "recommendation": payload.recommendation,
        "mocked": response.mocked,
    }
    application.save(update_fields=["ai_score", "ai_summary", "ai_details", "updated_at"])
    return application
