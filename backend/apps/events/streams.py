"""Redis Streams transport for the event bus (ADR-014).

Thin wrappers over the ``XADD`` / ``XREADGROUP`` / ``XACK`` commands so the
relay and consumers never touch a raw Redis client. The connection target is
``EVENT_BUS_URL`` (a dedicated Redis DB, distinct from cache/celery), and every
event lands on the single ``EVENT_BUS_STREAM`` stream.

Messages are flat string maps (Redis Streams requirement); the structured
payload is carried as a JSON string under the ``data`` field.
"""
from __future__ import annotations

import functools
import json
from typing import Any

import redis
from django.conf import settings


@functools.lru_cache(maxsize=1)
def get_client() -> redis.Redis:
    """Process-wide Redis client for the bus, decoding responses to ``str``."""
    url = getattr(settings, "EVENT_BUS_URL", "redis://localhost:6379/3")
    return redis.Redis.from_url(url, decode_responses=True)


def _stream_name() -> str:
    return getattr(settings, "EVENT_BUS_STREAM", "bridgelyn:events")


def _maxlen() -> int:
    return int(getattr(settings, "EVENT_BUS_MAXLEN", 100_000))


def publish(
    *,
    event_id: str,
    event_type: str,
    aggregate_type: str,
    aggregate_id: str,
    payload: dict[str, Any],
    client: redis.Redis | None = None,
) -> str:
    """``XADD`` one event to the stream. Returns the Redis message id.

    The stream is approximately capped (``MAXLEN ~``) so it cannot grow without
    bound; consumers that fall far behind lose the oldest events rather than
    exhausting Redis memory.
    """
    conn = client or get_client()
    fields = {
        "event_id": event_id,
        "event_type": event_type,
        "aggregate_type": aggregate_type,
        "aggregate_id": aggregate_id,
        "data": json.dumps(payload, separators=(",", ":")),
    }
    return conn.xadd(_stream_name(), fields, maxlen=_maxlen(), approximate=True)


def ensure_group(group: str, *, client: redis.Redis | None = None) -> None:
    """Create the consumer group at the stream tail if it does not exist.

    ``MKSTREAM`` lets the group be created before the stream has any events.
    Re-creating an existing group raises ``BUSYGROUP``, which we swallow so the
    call is idempotent.
    """
    conn = client or get_client()
    try:
        conn.xgroup_create(_stream_name(), group, id="$", mkstream=True)
    except redis.ResponseError as exc:
        if "BUSYGROUP" not in str(exc):
            raise


def read_group(
    group: str,
    consumer: str,
    *,
    count: int = 10,
    block_ms: int = 5000,
    client: redis.Redis | None = None,
) -> list[tuple[str, dict[str, str]]]:
    """Block-read up to ``count`` new (never-delivered) messages for the group.

    Returns a list of ``(message_id, fields)`` tuples (possibly empty on
    timeout). Only undelivered messages (``>``) are read; redelivery of
    un-acked messages after a crash is handled separately via ``XAUTOCLAIM``.
    """
    conn = client or get_client()
    response = conn.xreadgroup(
        group, consumer, {_stream_name(): ">"}, count=count, block=block_ms
    )
    if not response:
        return []
    # Single stream → one (stream_name, entries) pair.
    _stream, entries = response[0]
    return [(msg_id, fields) for msg_id, fields in entries]


def ack(group: str, message_id: str, *, client: redis.Redis | None = None) -> None:
    """``XACK`` a processed message so it is not redelivered."""
    conn = client or get_client()
    conn.xack(_stream_name(), group, message_id)


def decode_payload(fields: dict[str, str]) -> dict[str, Any]:
    """Parse the JSON ``data`` field back into a dict (``{}`` if absent/bad)."""
    raw = fields.get("data", "")
    if not raw:
        return {}
    try:
        return json.loads(raw)
    except json.JSONDecodeError:
        return {}
