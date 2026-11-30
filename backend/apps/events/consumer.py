"""Consumer scaffold for core-side event handlers (ADR-014).

Satellites (Feed, Notifications) run their own FastAPI consumers; this scaffold
is for handlers that live *inside* the core — e.g. gamification awarding XP when
it sees ``session.attended`` (Phase 3.5). Register a handler with the
``@handler`` decorator, then run the loop via the ``run_event_consumer``
management command.

Delivery is at-least-once, so handlers must be idempotent. Each message carries
the originating outbox ``event_id``; key your dedupe on that.
"""
from __future__ import annotations

import logging
from collections.abc import Callable
from dataclasses import dataclass
from typing import Any

from . import streams

logger = logging.getLogger(__name__)

# event_type -> list of handler callables
_REGISTRY: dict[str, list[Callable[[Event], None]]] = {}


@dataclass(frozen=True)
class Event:
    """Decoded bus event handed to consumer handlers."""

    id: str
    type: str
    aggregate_type: str
    aggregate_id: str
    payload: dict[str, Any]

    @classmethod
    def from_fields(cls, fields: dict[str, str]) -> Event:
        return cls(
            id=fields.get("event_id", ""),
            type=fields.get("event_type", ""),
            aggregate_type=fields.get("aggregate_type", ""),
            aggregate_id=fields.get("aggregate_id", ""),
            payload=streams.decode_payload(fields),
        )


def handler(event_type: str) -> Callable[[Callable[[Event], None]], Callable[[Event], None]]:
    """Register ``fn`` as a handler for ``event_type``."""

    def decorator(fn: Callable[[Event], None]) -> Callable[[Event], None]:
        _REGISTRY.setdefault(event_type, []).append(fn)
        return fn

    return decorator


def dispatch(event: Event) -> None:
    """Invoke every handler registered for ``event.type``.

    Handler exceptions are logged and swallowed so one bad handler cannot block
    the message from being acked or starve other handlers; failed work is the
    handler's own retry concern (it should be idempotent).
    """
    handlers = _REGISTRY.get(event.type, [])
    if not handlers:
        logger.debug("No handler registered for %s; skipping", event.type)
        return
    for fn in handlers:
        try:
            fn(event)
        except Exception:  # noqa: BLE001 — isolate handler failures
            logger.exception("Handler %s failed for event %s", fn.__name__, event.id)


def registered_event_types() -> frozenset[str]:
    """The set of event types that currently have at least one handler."""
    return frozenset(_REGISTRY)


def run(
    *,
    group: str,
    consumer: str,
    block_ms: int = 5000,
    batch: int = 10,
    max_iterations: int | None = None,
) -> int:
    """Run the read → dispatch → ack loop. Returns the number of messages handled.

    ``max_iterations`` bounds the loop (used by tests / one-shot runs); ``None``
    runs forever, which is how the management command invokes it.
    """
    streams.ensure_group(group)
    handled = 0
    iteration = 0

    while max_iterations is None or iteration < max_iterations:
        iteration += 1
        messages = streams.read_group(group, consumer, count=batch, block_ms=block_ms)
        for msg_id, fields in messages:
            dispatch(Event.from_fields(fields))
            streams.ack(group, msg_id)
            handled += 1

    return handled
