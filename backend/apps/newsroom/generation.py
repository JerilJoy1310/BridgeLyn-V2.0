"""Story generation via the AI seam (Phase 5).

Uses ``core/ai.complete_structured`` with a deterministic mock factory, so the
newsroom works with or without a provider key (ADR-005).
"""
from __future__ import annotations

from functools import partial

from pydantic import BaseModel, Field

from core.ai import complete_structured

from .models import NewsCategory, NewsStory

NEWS_SYSTEM = (
    "You are a careers editor writing short, practical news briefs for students "
    "entering the job market in India. Return STRICT JSON with: title (<=120 chars), "
    "summary (<=300 chars), body (2-4 short paragraphs), key_takeaways (3-5 bullets)."
)

# Default topics generated on a schedule, one per category.
DEFAULT_TOPICS: dict[str, str] = {
    NewsCategory.CAREERS: "Breaking into product roles without a CS degree",
    NewsCategory.INDUSTRY: "How AI is reshaping entry-level engineering jobs",
    NewsCategory.SKILLS: "The skills hiring managers screen for in 2026",
    NewsCategory.HIRING: "What campus hiring looks like this season",
}


class NewsStoryPayload(BaseModel):
    title: str = Field(min_length=4, max_length=160)
    summary: str = Field(max_length=400, default="")
    body: str = Field(max_length=4000, default="")
    key_takeaways: list[str] = Field(default_factory=list, max_length=6)


def _user_prompt(topic: str, category: str) -> str:
    return f"Write a brief in the '{category}' category about: {topic}."


def _mock_story(topic: str, category: str) -> NewsStoryPayload:
    return NewsStoryPayload(
        title=f"{topic}",
        summary=(
            f"A quick brief on {topic.lower()} — what it means for students "
            "and how to act on it."
        ),
        body=(
            f"{topic} is increasingly relevant for students preparing to enter the workforce. "
            "Employers are placing more weight on demonstrable, evidence-based skills than on "
            "pedigree.\n\n"
            "Build a portfolio of real projects, get verified on the things you claim, and ask "
            "mentors for targeted feedback. Small, consistent steps compound over a semester."
        ),
        key_takeaways=[
            "Evidence beats pedigree — show your work.",
            "Verify key skills and credentials.",
            "Use mentor feedback to close gaps fast.",
        ],
    )


def generate_story(*, topic: str, category: str) -> NewsStory:
    """Generate and persist one news story."""
    payload, response = complete_structured(
        schema=NewsStoryPayload,
        system=NEWS_SYSTEM,
        user=_user_prompt(topic, category),
        mock_factory=partial(_mock_story, topic, category),
    )
    return NewsStory.objects.create(
        title=payload.title,
        summary=payload.summary,
        body=payload.body,
        key_takeaways=payload.key_takeaways,
        category=category,
        model_used=response.model_used,
        mocked=response.mocked,
    )


def generate_default_stories() -> int:
    """Generate one story per default topic. Returns the count generated."""
    count = 0
    for category, topic in DEFAULT_TOPICS.items():
        generate_story(topic=topic, category=category)
        count += 1
    return count
