"""Recruiter + company model — AUTH-03."""
from __future__ import annotations

import uuid

from django.conf import settings
from django.db import models


class PlanTier(models.TextChoices):
    FREE = "free", "Free"
    PREMIUM = "premium", "Premium"  # billing wires in payments phase


class Company(models.Model):
    """A recruiter's organisation. Plan tier is here, billing comes later."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    name = models.CharField(max_length=200)
    domain = models.CharField(max_length=200, db_index=True)
    website = models.URLField(blank=True)
    plan = models.CharField(
        max_length=20, choices=PlanTier.choices, default=PlanTier.FREE
    )
    domain_verified = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "recruiters_company"
        ordering = ("-created_at",)

    def __str__(self) -> str:
        return f"Company<{self.name}>"


class RecruiterProfile(models.Model):
    """A recruiter user, linked to a Company."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="recruiter_profile",
    )
    company = models.ForeignKey(
        Company, on_delete=models.PROTECT, related_name="recruiters"
    )
    title = models.CharField(max_length=200, blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "recruiters_profile"
        ordering = ("-created_at",)

    def __str__(self) -> str:
        return f"RecruiterProfile<{self.user.email}@{self.company.name}>"
