"""Persisted Jo outputs — students can see roadmap history."""
from __future__ import annotations

import uuid

from django.conf import settings
from django.db import models


class CareerRoadmap(models.Model):
    """F-JO-01 — a generated career roadmap for a student."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="career_roadmaps",
    )
    target_role = models.CharField(max_length=120)
    payload = models.JSONField()
    model_used = models.CharField(max_length=80)
    mocked = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        db_table = "jo_career_roadmap"
        ordering = ("-created_at",)
        indexes = [models.Index(fields=["student", "-created_at"])]

    def __str__(self) -> str:
        return f"CareerRoadmap<{self.student_id} → {self.target_role}>"


class SkillGapReport(models.Model):
    """F-JO-03 — skill gap output."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="skill_gap_reports",
    )
    target_role = models.CharField(max_length=120)
    overall_readiness = models.PositiveSmallIntegerField()
    payload = models.JSONField()
    model_used = models.CharField(max_length=80)
    mocked = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True, db_index=True)

    class Meta:
        db_table = "jo_skill_gap_report"
        ordering = ("-created_at",)

    def __str__(self) -> str:
        return f"SkillGapReport<{self.student_id} → {self.target_role}>"
