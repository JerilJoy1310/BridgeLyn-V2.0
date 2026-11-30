"""Map bus event payloads to human notification content (Phase 3.5)."""
from __future__ import annotations

_LEAD_LABEL = {"24h": "24 hours", "1h": "1 hour"}


def content_for_requested(payload: dict) -> tuple[str, str, str]:
    """Return (kind, title, body) for a ``notification.requested`` payload."""
    kind = payload.get("kind", "general")

    if kind == "session_reminder":
        lead = _LEAD_LABEL.get(payload.get("lead", ""), "soon")
        topic = payload.get("topic", "your session")
        return (
            "session_reminder",
            "Upcoming mentorship session",
            f"Your session '{topic}' starts in {lead}.",
        )

    if kind == "session_no_show":
        return (
            "session_no_show",
            "Session marked as no-show",
            "A confirmed session was automatically marked no-show because it wasn't completed.",
        )

    return (kind, payload.get("title", "Notification"), payload.get("body", ""))
