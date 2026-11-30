"""Student profile + onboarding state."""
from __future__ import annotations

import uuid

from django.conf import settings
from django.db import models


class EducationLevel(models.TextChoices):
    HIGH_SCHOOL = "high_school", "High School"
    UNDERGRAD = "undergrad", "Undergraduate"
    POSTGRAD = "postgrad", "Postgraduate"
    PHD = "phd", "PhD"
    OTHER = "other", "Other"


class StudentProfile(models.Model):
    """
    AUTH-01 + onboarding wizard target.

    Owned 1:1 by a User with role=student.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="student_profile",
    )

    # Onboarding wizard fields
    institution = models.CharField(max_length=200, blank=True)
    education_level = models.CharField(
        max_length=20, choices=EducationLevel.choices, blank=True
    )
    graduation_year = models.PositiveSmallIntegerField(null=True, blank=True)

    # Goals + interests (JSON for flexibility — refine schema in Phase 5)
    target_roles = models.JSONField(default=list, blank=True)
    target_domains = models.JSONField(default=list, blank=True)
    skills = models.JSONField(default=list, blank=True)
    interests = models.JSONField(default=list, blank=True)

    # Onboarding state
    onboarding_completed = models.BooleanField(default=False, db_index=True)
    onboarding_completed_at = models.DateTimeField(null=True, blank=True)

    # XP / reputation (incremented by signals from other apps in later phases)
    xp = models.PositiveIntegerField(default=0, db_index=True)
    reputation_score = models.PositiveIntegerField(default=0, db_index=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "students_profile"
        ordering = ("-created_at",)

    def __str__(self) -> str:
        return f"StudentProfile<{self.user.email}>"
