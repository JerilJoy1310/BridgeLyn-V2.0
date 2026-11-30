"""Transactional outbox table for the event bus (ADR-014).

Domain code calls :func:`apps.events.publisher.publish_event` inside the same
DB transaction as the state change it describes. The event is written here as a
``PENDING`` row, so it commits atomically with the business write — no event is
ever lost because the app crashed between "save" and "publish", and none is
ever published for a transaction that rolled back.

A relay (see ``relay.py`` / ``tasks.py``) later drains ``PENDING`` rows onto the
Redis Stream and flips them to ``PUBLISHED``. Delivery is therefore
*at-least-once*: a crash between the stream write and the status update can
re-publish a row. Consumers must dedupe on :attr:`OutboxEvent.id`, which travels
with every message.
"""
from __future__ import annotations

import uuid

from django.db import models


class OutboxEvent(models.Model):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        PUBLISHED = "published", "Published"
        FAILED = "failed", "Failed"

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)

    # <aggregate>.<verb>, e.g. "post.created". See apps.events.types.
    event_type = models.CharField(max_length=100)

    # The aggregate this event is about, e.g. ("post", "<uuid>").
    aggregate_type = models.CharField(max_length=50)
    aggregate_id = models.CharField(max_length=64)

    payload = models.JSONField(default=dict)

    status = models.CharField(
        max_length=12, choices=Status.choices, default=Status.PENDING
    )
    attempts = models.PositiveIntegerField(default=0)
    last_error = models.TextField(blank=True, default="")

    created_at = models.DateTimeField(auto_now_add=True)
    published_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ["created_at"]
        indexes = [
            # The relay's hot query: oldest pending rows first.
            models.Index(fields=["status", "created_at"], name="outbox_status_created_idx"),
        ]

    def __str__(self) -> str:
        return f"{self.event_type} ({self.status}) {self.id}"
