"""Daily.co video rooms for virtual sessions (Phase 3, F-MNT-01).

Mirrors the AI layer's mock-mode philosophy (ADR-005): when ``DAILY_API_KEY`` is
unset, a deterministic placeholder room URL is returned so the booking flow is
fully demoable without a provider account. Set the key to mint real rooms.
"""
from __future__ import annotations

import logging

import httpx
from django.conf import settings

logger = logging.getLogger(__name__)


def is_mock_mode() -> bool:
    return not getattr(settings, "DAILY_API_KEY", "")


def create_room(*, session_id: str) -> tuple[str, bool]:
    """Create a video room for a session. Returns (room_url, mocked).

    On any real-API failure we fall back to a mock URL rather than blocking the
    confirmation — a missing video link should never stop a session being booked.
    """
    domain = getattr(settings, "DAILY_DOMAIN", "") or "bridgelyn.daily.co"
    room_name = f"bridgelyn-{session_id}"

    if is_mock_mode():
        return f"https://{domain}/{room_name}", True

    try:
        resp = httpx.post(
            "https://api.daily.co/v1/rooms",
            headers={"Authorization": f"Bearer {settings.DAILY_API_KEY}"},
            json={"name": room_name, "privacy": "private"},
            timeout=getattr(settings, "DAILY_API_TIMEOUT", 10.0),
        )
        resp.raise_for_status()
        url = str(resp.json()["url"])
    except (httpx.HTTPError, KeyError, ValueError) as exc:
        logger.warning("Daily.co room creation failed (%s); using mock URL", exc)
        return f"https://{domain}/{room_name}", True

    return url, False
