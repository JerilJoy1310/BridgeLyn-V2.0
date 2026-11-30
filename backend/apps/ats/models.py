"""Persisted résumé analyses."""
from __future__ import annotations

import uuid

from django.conf import settings
from django.db import models


class ResumeAnalysis(models.Model):
    """F-ATS-01–04 — every résumé upload + score is persisted."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="resume_analyses",
    )
    filename = models.CharField(max_length=255)
    source_format = models.CharField(max_length=8)
    target_role = models.CharField(max_length=120, blank=True)

    # Scores
    ats_compatibility = models.PositiveSmallIntegerField()
    quality_score = models.PositiveSmallIntegerField()
    industry_match = models.PositiveSmallIntegerField()
    length_score = models.PositiveSmallIntegerField()

    # Diagnostics
    sections_found = models.JSONField(default=list)
    missing_skills = models.JSONField(default=list)

    # Raw text kept for downstream LLM use; truncated for storage.
    extracted_text = models.TextField(blank=True)
    word_count = models.PositiveIntegerField()

    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        db_table = "ats_resume_analysis"
        ordering = ("-created_at",)
        indexes = [models.Index(fields=["student", "-created_at"])]

    def __str__(self) -> str:
        return f"ResumeAnalysis<{self.student_id} {self.quality_score}/100>"
