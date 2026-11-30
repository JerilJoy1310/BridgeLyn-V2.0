"""Core-side event-handler registry aggregator (ADR-014).

``run_event_consumer`` imports this single module before starting the loop;
importing each app's handler module here registers its ``@handler`` callables.
Add a line per app that consumes bus events in-core.
"""
from __future__ import annotations

# Gamification: award XP on session.attended / session.reviewed (Phase 3.5).
from apps.gamification import handlers as _gamification_handlers  # noqa: F401

# Notifications: create in-app notifications on notification.requested etc. (Phase 3.5).
from apps.notifications import handlers as _notification_handlers  # noqa: F401
