"""In-app notification model (Phase 3.5).

Notifications are created in-core by consuming ``notification.requested`` (and a
few domain events) off the bus. Email/push delivery is best-effort on top. Kept
in-core behind a clean app boundary; physical extraction to a satellite is
deferred per ADR-014/021.
"""
from __future__ import annotations

import uuid

from django.conf import settings
from django.db import models


class Notification(models.Model):
    """A single in-app notification for one recipient."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    recipient = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="notifications",
    )
    kind = models.CharField(max_length=40)
    title = models.CharField(max_length=200)
    body = models.TextField(blank=True, default="")
    # Arbitrary structured context (e.g. session_id, url) for the client.
    data = models.JSONField(default=dict, blank=True)

    is_read = models.BooleanField(default=False)
    # Originating bus event id; "" for directly-created notifications.
    event_id = models.CharField(max_length=64, blank=True, default="")

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "notifications_notification"
        ordering = ("-created_at",)
        indexes = [
            models.Index(fields=["recipient", "is_read", "created_at"]),
        ]
        constraints = [
            # Dedupe event-driven notifications; direct ones (event_id="") exempt.
            models.UniqueConstraint(
                fields=["recipient", "event_id", "kind"],
                condition=~models.Q(event_id=""),
                name="unique_notification_per_event_kind",
            ),
        ]

    def __str__(self) -> str:
        return f"Notification<{self.recipient_id} {self.kind} read={self.is_read}>"
