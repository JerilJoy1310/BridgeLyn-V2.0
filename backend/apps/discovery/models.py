"""Discovery models (Phase 5).

``ProfileView`` powers "who viewed your profile" — recorded when someone opens a
candidate's profile (deduped to once per viewer/profile/day so counts are honest).
"""
from __future__ import annotations

import uuid

from django.conf import settings
from django.db import models
from django.utils import timezone


class ProfileView(models.Model):
    """One record per (viewer, viewed_user, day)."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    viewer = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="profile_views_made"
    )
    viewed_user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="profile_views_received"
    )
    viewed_on = models.DateField(default=timezone.localdate)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "discovery_profile_view"
        ordering = ("-created_at",)
        indexes = [models.Index(fields=["viewed_user", "-created_at"])]
        constraints = [
            models.UniqueConstraint(
                fields=["viewer", "viewed_user", "viewed_on"],
                name="unique_view_per_day",
            ),
        ]

    def __str__(self) -> str:
        return f"ProfileView<{self.viewer_id} -> {self.viewed_user_id} {self.viewed_on}>"
