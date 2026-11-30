"""Public entry point for emitting domain events (ADR-014).

Domain code calls :func:`publish_event` inside the transaction that performs the
state change. The event is persisted to the outbox (``PENDING``) and a relay
nudge is scheduled via ``transaction.on_commit`` so it reaches the bus with low
latency on the happy path; the periodic relay beat task is the safety net if
that nudge is lost.

Example::

    from apps.events import publisher, types

    with transaction.atomic():
        post = Post.objects.create(...)
        publisher.publish_event(
            event_type=types.POST_CREATED,
            aggregate_type="post",
            aggregate_id=str(post.id),
            payload={"author_id": str(post.author_id)},
        )
"""
from __future__ import annotations

import logging
from typing import Any

from django.db import transaction

from .models import OutboxEvent
from .types import is_known_event

logger = logging.getLogger(__name__)


class UnknownEventError(ValueError):
    """Raised when an unregistered event type is published."""


def publish_event(
    *,
    event_type: str,
    aggregate_type: str,
    aggregate_id: str,
    payload: dict[str, Any] | None = None,
    nudge: bool = True,
) -> OutboxEvent:
    """Write an event to the transactional outbox and return the stored row.

    Must be called inside a DB transaction so the event commits atomically with
    the business write. Validates ``event_type`` against the registry to fail
    fast on typos.

    :param nudge: schedule an immediate relay task on commit for low latency.
        Set ``False`` in tests or bulk paths where the periodic relay suffices.
    """
    if not is_known_event(event_type):
        raise UnknownEventError(f"Unknown event type: {event_type!r}")

    event = OutboxEvent.objects.create(
        event_type=event_type,
        aggregate_type=aggregate_type,
        aggregate_id=aggregate_id,
        payload=payload or {},
    )

    if nudge:
        transaction.on_commit(_schedule_relay)

    logger.debug("Queued outbox event %s (%s)", event.id, event_type)
    return event


def _schedule_relay() -> None:
    """Best-effort low-latency relay trigger; periodic beat is the safety net."""
    # Imported lazily so importing the publisher never drags in Celery wiring.
    from .tasks import relay_outbox_events

    try:
        relay_outbox_events.delay()
    except Exception:  # noqa: BLE001 — broker hiccup must never break the write
        logger.warning("Could not schedule relay nudge; periodic relay will catch up")
