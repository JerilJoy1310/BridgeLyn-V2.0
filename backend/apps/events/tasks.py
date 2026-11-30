"""Celery tasks for the outbox relay (ADR-014).

``relay_outbox_events`` is fired two ways:
  * an immediate ``.delay()`` nudge on transaction commit (low latency), and
  * a periodic beat (the safety net that catches anything the nudge missed —
    e.g. broker was momentarily down).

Register the periodic schedule in dev/prod settings, e.g.::

    CELERY_BEAT_SCHEDULE = {
        "relay-outbox-events": {
            "task": "apps.events.tasks.relay_outbox_events",
            "schedule": 10.0,
        },
    }
"""
from __future__ import annotations

from celery import shared_task

from .relay import relay_pending_events


@shared_task(name="apps.events.tasks.relay_outbox_events", ignore_result=True)
def relay_outbox_events(batch_size: int = 100) -> int:
    """Celery wrapper around :func:`apps.events.relay.relay_pending_events`."""
    return relay_pending_events(batch_size=batch_size)
