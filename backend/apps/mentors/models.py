"""Mentor profile + application + verification queue."""
from __future__ import annotations

import uuid

from django.conf import settings
from django.db import models


class ExpertiseDomain(models.TextChoices):
    SOFTWARE_ENGINEERING = "software_engineering", "Software Engineering"
    DATA_SCIENCE = "data_science", "Data Science"
    AI_ML = "ai_ml", "AI & ML"
    CYBERSECURITY = "cybersecurity", "Cybersecurity"
    PRODUCT_MANAGEMENT = "product_management", "Product Management"
    UI_UX = "ui_ux", "UI/UX"
    BUSINESS_MGMT = "business_management", "Business & Management"


class ApplicationStatus(models.TextChoices):
    PENDING = "pending", "Pending Review"
    UNDER_REVIEW = "under_review", "Under Review"
    APPROVED = "approved", "Approved"
    REJECTED = "rejected", "Rejected"


class MentorApplication(models.Model):
    """AUTH-02 + F-MNT-04 — submitted by aspiring mentors."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="mentor_application",
    )

    # Application data
    linkedin_url = models.URLField()
    current_title = models.CharField(max_length=200)
    current_company = models.CharField(max_length=200)
    years_of_experience = models.PositiveSmallIntegerField()
    primary_domain = models.CharField(max_length=30, choices=ExpertiseDomain.choices)
    secondary_domains = models.JSONField(default=list, blank=True)
    bio = models.TextField(blank=True)
    motivation = models.TextField(blank=True)
    identity_document_url = models.URLField(blank=True)  # S3 in Phase 4

    # Verification workflow
    status = models.CharField(
        max_length=20,
        choices=ApplicationStatus.choices,
        default=ApplicationStatus.PENDING,
        db_index=True,
    )
    reviewer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="mentor_applications_reviewed",
    )
    review_notes = models.TextField(blank=True)
    reviewed_at = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "mentors_application"
        ordering = ("-created_at",)

    def __str__(self) -> str:
        return f"MentorApplication<{self.user.email}, {self.status}>"


class MentorProfile(models.Model):
    """Active mentor — created on application approval."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="mentor_profile",
    )

    headline = models.CharField(max_length=200, blank=True)
    bio = models.TextField(blank=True)
    primary_domain = models.CharField(max_length=30, choices=ExpertiseDomain.choices)
    secondary_domains = models.JSONField(default=list, blank=True)
    years_of_experience = models.PositiveSmallIntegerField(default=0)
    linkedin_url = models.URLField(blank=True)

    is_verified = models.BooleanField(default=True, db_index=True)
    is_accepting_sessions = models.BooleanField(default=True)
    verified_at = models.DateTimeField(null=True, blank=True)

    sessions_completed = models.PositiveIntegerField(default=0)
    average_rating = models.DecimalField(max_digits=3, decimal_places=2, default=0)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "mentors_profile"
        ordering = ("-created_at",)

    def __str__(self) -> str:
        return f"MentorProfile<{self.user.email}>"
