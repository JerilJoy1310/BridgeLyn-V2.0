"""Outbox relay: drain PENDING events onto the Redis Stream (ADR-014).

Runs from a Celery task (immediate nudge + periodic beat). Uses
``select_for_update(skip_locked=True)`` so multiple relay workers can run
concurrently without publishing the same row twice — each grabs a disjoint
batch. A row that fails to publish ``EVENT_OUTBOX_MAX_ATTEMPTS`` times is parked
as ``FAILED`` for investigation rather than blocking the queue forever.
"""
from __future__ import annotations

import logging

from django.conf import settings
from django.db import transaction
from django.utils import timezone

from . import streams
from .models import OutboxEvent

logger = logging.getLogger(__name__)


def _max_attempts() -> int:
    return int(getattr(settings, "EVENT_OUTBOX_MAX_ATTEMPTS", 5))


def relay_pending_events(batch_size: int = 100) -> int:
    """Publish a batch of pending outbox rows. Returns the count published.

    Each row is locked, published to the stream, then flipped to ``PUBLISHED``
    in the same transaction. A publish failure increments ``attempts`` and either
    leaves the row ``PENDING`` (retry next run) or marks it ``FAILED`` once the
    attempt ceiling is hit.
    """
    published = 0
    max_attempts = _max_attempts()

    with transaction.atomic():
        rows = list(
            OutboxEvent.objects.select_for_update(skip_locked=True)
            .filter(status=OutboxEvent.Status.PENDING)
            .order_by("created_at")[:batch_size]
        )

        for event in rows:
            try:
                streams.publish(
                    event_id=str(event.id),
                    event_type=event.event_type,
                    aggregate_type=event.aggregate_type,
                    aggregate_id=event.aggregate_id,
                    payload=event.payload,
                )
            except Exception as exc:  # noqa: BLE001 — isolate one bad row
                event.attempts += 1
                event.last_error = str(exc)[:500]
                if event.attempts >= max_attempts:
                    event.status = OutboxEvent.Status.FAILED
                    logger.error(
                        "Outbox event %s failed permanently after %d attempts: %s",
                        event.id, event.attempts, exc,
                    )
                else:
                    logger.warning(
                        "Outbox event %s publish failed (attempt %d/%d): %s",
                        event.id, event.attempts, max_attempts, exc,
                    )
                event.save(update_fields=["attempts", "last_error", "status"])
                continue

            event.status = OutboxEvent.Status.PUBLISHED
            event.published_at = timezone.now()
            event.save(update_fields=["status", "published_at"])
            published += 1

    if published:
        logger.info("Relayed %d outbox event(s) to the bus", published)
    return published
