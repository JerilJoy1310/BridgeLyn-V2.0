"""Bus consumer: read the Redis stream and forward events to connected users.

Reads ``notification.requested`` off the shared event bus (ADR-015) and pushes a
compact message to each recipient's live websocket(s). Resilient: connection
errors are logged and retried, so a Redis blip never crashes the gateway.
"""
from __future__ import annotations

import asyncio
import json
import logging

import redis.asyncio as aioredis

from .config import Settings
from .hub import ConnectionManager

logger = logging.getLogger(__name__)

_FORWARDED = {"notification.requested"}


def _decode_event(fields: dict) -> dict:
    data = fields.get("data") or "{}"
    try:
        payload = json.loads(data)
    except (ValueError, TypeError):
        payload = {}
    return {
        "id": fields.get("event_id", ""),
        "type": fields.get("event_type", ""),
        "payload": payload,
    }


async def _ensure_group(redis: aioredis.Redis, stream: str, group: str) -> None:
    try:
        await redis.xgroup_create(name=stream, groupname=group, id="$", mkstream=True)
    except aioredis.ResponseError as exc:
        if "BUSYGROUP" not in str(exc):
            raise


async def run_bus_consumer(hub: ConnectionManager, settings: Settings) -> None:
    """Forever: read new bus events, forward the relevant ones to connected users."""
    redis = aioredis.from_url(settings.event_bus_url, decode_responses=True)
    await _ensure_group(redis, settings.event_bus_stream, settings.consumer_group)
    logger.info("realtime bus consumer started on %s", settings.event_bus_stream)

    while True:
        try:
            resp = await redis.xreadgroup(
                groupname=settings.consumer_group,
                consumername=settings.consumer_name,
                streams={settings.event_bus_stream: ">"},
                count=20,
                block=5000,
            )
            for _stream, messages in resp or []:
                for msg_id, fields in messages:
                    await _forward(hub, _decode_event(fields))
                    await redis.xack(settings.event_bus_stream, settings.consumer_group, msg_id)
        except asyncio.CancelledError:
            break
        except Exception:  # noqa: BLE001 — keep the consumer alive across blips
            logger.exception("realtime bus consumer error; retrying shortly")
            await asyncio.sleep(2)


async def _forward(hub: ConnectionManager, event: dict) -> None:
    if event["type"] not in _FORWARDED:
        return
    recipients = event["payload"].get("recipient_user_ids", [])
    if not recipients:
        return
    await hub.send_to_users(
        [str(r) for r in recipients],
        {"type": "notification", "kind": event["payload"].get("kind", ""), "event_id": event["id"]},
    )
