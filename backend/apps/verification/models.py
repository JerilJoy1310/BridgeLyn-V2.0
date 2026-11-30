"""Verification models (Phase 4, F-VPI-01/02/03/05).

A user requests verification of a claim (professional background, identity,
skill, project) with supporting evidence; a Super Admin approves or rejects.
Approved requests act as profile badges. Identity docs live in S3/R2 (ADR-017);
here we store the object URL.
"""
from __future__ import annotations

import uuid

from django.conf import settings
from django.db import models


class VerificationKind(models.TextChoices):
    PROFESSIONAL = "professional", "Professional background"  # F-VPI-03
    IDENTITY = "identity", "Identity"                          # F-VPI-01
    SKILL = "skill", "Skill"                                   # F-VPI-05
    PROJECT = "project", "Project"                             # F-VPI-02


class VerificationStatus(models.TextChoices):
    PENDING = "pending", "Pending"
    APPROVED = "approved", "Approved"
    REJECTED = "rejected", "Rejected"


class VerificationRequest(models.Model):
    """A user's request to verify a claim, decided by a Super Admin."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="verification_requests",
    )
    kind = models.CharField(max_length=16, choices=VerificationKind.choices)
    # What's being verified, e.g. a skill name or project title.
    subject = models.CharField(max_length=160, blank=True, default="")
    note = models.TextField(blank=True, default="")
    evidence_url = models.URLField(blank=True, default="")
    # S3/R2 object URL for an uploaded identity/credential document (ADR-017).
    document_url = models.URLField(blank=True, default="")

    status = models.CharField(
        max_length=10, choices=VerificationStatus.choices,
        default=VerificationStatus.PENDING, db_index=True,
    )
    reviewer = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True, blank=True,
        on_delete=models.SET_NULL,
        related_name="verification_reviews",
    )
    decision_note = models.CharField(max_length=255, blank=True, default="")

    created_at = models.DateTimeField(auto_now_add=True)
    decided_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "verification_request"
        ordering = ("-created_at",)
        indexes = [models.Index(fields=["status", "created_at"])]
        constraints = [
            # One open request per (user, kind, subject) so the queue can't be spammed.
            models.UniqueConstraint(
                fields=["user", "kind", "subject"],
                condition=models.Q(status="pending"),
                name="unique_pending_verification",
            ),
        ]

    def __str__(self) -> str:
        return f"VerificationRequest<{self.user_id} {self.kind} {self.status}>"
