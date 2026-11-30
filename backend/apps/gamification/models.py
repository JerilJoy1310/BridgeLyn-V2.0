"""Gamification models (Phase 3.5).

``XPProfile`` is the per-user denormalised total (kept current so the leaderboard
is a single ordered read). ``XPAward`` is the immutable ledger of each grant —
keyed on the originating bus ``event_id`` so at-least-once redelivery never
double-counts (ADR-014/015).
"""
from __future__ import annotations

import uuid

from django.conf import settings
from django.db import models


class XPProfile(models.Model):
    """Denormalised XP total + level for one user (drives the leaderboard)."""

    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="xp_profile",
    )
    total_xp = models.PositiveIntegerField(default=0)
    level = models.PositiveSmallIntegerField(default=1)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "gamification_xp_profile"
        ordering = ("-total_xp",)
        indexes = [models.Index(fields=["-total_xp"], name="xp_total_desc_idx")]

    def __str__(self) -> str:
        return f"XPProfile<{self.user_id} xp={self.total_xp} lvl={self.level}>"


class XPAward(models.Model):
    """An immutable XP grant. Unique per (user, event_id) for idempotency."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="xp_awards",
    )
    points = models.PositiveSmallIntegerField()
    # A short machine reason, typically the bus event_type (e.g. "session.attended").
    reason = models.CharField(max_length=64)
    # Originating outbox event UUID; "" for manual/admin grants.
    event_id = models.CharField(max_length=64, blank=True, default="")

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "gamification_xp_award"
        ordering = ("-created_at",)
        indexes = [models.Index(fields=["user", "created_at"])]
        constraints = [
            # Dedupe event-driven grants; manual grants (event_id="") are exempt.
            models.UniqueConstraint(
                fields=["user", "event_id"],
                condition=~models.Q(event_id=""),
                name="unique_award_per_user_event",
            ),
        ]

    def __str__(self) -> str:
        return f"XPAward<{self.user_id} +{self.points} {self.reason}>"
