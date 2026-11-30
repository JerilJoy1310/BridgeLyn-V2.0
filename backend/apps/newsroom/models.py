"""Newsroom models (Phase 5).

AI-generated career/industry stories. Generation goes through the model-agnostic
``core/ai`` seam (ADR-005) — with no provider key it returns deterministic mock
stories, so the newsroom is always populated and demoable.
"""
from __future__ import annotations

import uuid

from django.db import models


class NewsCategory(models.TextChoices):
    CAREERS = "careers", "Careers"
    INDUSTRY = "industry", "Industry"
    SKILLS = "skills", "Skills"
    HIRING = "hiring", "Hiring trends"


class NewsStory(models.Model):
    """A generated news story."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=200)
    summary = models.CharField(max_length=500, blank=True, default="")
    body = models.TextField(blank=True, default="")
    key_takeaways = models.JSONField(default=list, blank=True)
    category = models.CharField(
        max_length=16, choices=NewsCategory.choices, default=NewsCategory.CAREERS, db_index=True
    )

    model_used = models.CharField(max_length=80, blank=True, default="")
    mocked = models.BooleanField(default=False)
    is_published = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "newsroom_story"
        ordering = ("-created_at",)
        indexes = [models.Index(fields=["is_published", "-created_at"])]

    def __str__(self) -> str:
        return f"NewsStory<{self.title[:40]!r}>"
