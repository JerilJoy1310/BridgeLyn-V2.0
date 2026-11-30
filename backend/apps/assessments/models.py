"""Assessment result model (Phase 5)."""
from __future__ import annotations

import uuid

from django.conf import settings
from django.db import models


class AssessmentResult(models.Model):
    """A completed Big Five assessment. Latest per user is the active profile."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="assessment_results"
    )
    instrument = models.CharField(max_length=40, default="mini-ipip")
    # {"O": int, "C": int, "E": int, "A": int, "N": int} on a 0–100 scale.
    scores = models.JSONField(default=dict)
    responses = models.JSONField(default=dict)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "assessments_result"
        ordering = ("-created_at",)
        indexes = [models.Index(fields=["user", "-created_at"])]

    def __str__(self) -> str:
        return f"AssessmentResult<{self.user_id} {self.scores}>"
