"""Projects & Initiatives Hub models (Phase 4, F-HUB-01/02).

A student-led project or initiative others can discover and express interest in
joining. Distinct from the personal showcase: these are open, collaborative.
"""
from __future__ import annotations

import uuid

from django.conf import settings
from django.db import models


class InitiativeKind(models.TextChoices):
    PROJECT = "project", "Project"
    INITIATIVE = "initiative", "Initiative"
    # A research collaboration, listed in the Research hub too (ADR-029).
    RESEARCH = "research", "Research collaboration"


class InitiativeStatus(models.TextChoices):
    OPEN = "open", "Open"
    CLOSED = "closed", "Closed"


class Initiative(models.Model):
    """An open project/initiative seeking collaborators."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="initiatives"
    )
    kind = models.CharField(
        max_length=12, choices=InitiativeKind.choices, default=InitiativeKind.PROJECT
    )
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True, default="")
    category = models.CharField(max_length=60, blank=True, default="")
    # Roles/skills the initiative is looking for.
    looking_for = models.JSONField(default=list, blank=True)
    status = models.CharField(
        max_length=8, choices=InitiativeStatus.choices, default=InitiativeStatus.OPEN
    )
    interest_count = models.PositiveIntegerField(default=0)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "initiatives_initiative"
        ordering = ("-created_at",)
        indexes = [models.Index(fields=["status", "-created_at"])]

    def __str__(self) -> str:
        return f"Initiative<{self.title} by {self.owner_id}>"


class InitiativeInterest(models.Model):
    """A user's expression of interest in joining an initiative. One per user."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    initiative = models.ForeignKey(
        Initiative, on_delete=models.CASCADE, related_name="interests"
    )
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="initiative_interests"
    )
    message = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "initiatives_interest"
        ordering = ("-created_at",)
        constraints = [
            models.UniqueConstraint(
                fields=["initiative", "user"], name="unique_interest_per_initiative"
            ),
        ]

    def __str__(self) -> str:
        return f"InitiativeInterest<{self.user_id} -> {self.initiative_id}>"
