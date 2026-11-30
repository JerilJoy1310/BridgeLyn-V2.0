"""Session reminders + no-show automation (Phase 3).

Both are idempotent sweeps run from Celery beat (see ``tasks.py``):

* :func:`send_session_reminders` emits a ``notification.requested`` bus event
  (ADR-014) 24h and 1h before a confirmed session, marking the session so a
  reminder is never sent twice. Honours the ADR-005 philosophy — no external
  provider needed; the notifications satellite consumes the event later, and in
  dev the event simply lands on the bus.
* :func:`flag_no_show_sessions` auto-flags confirmed sessions whose end passed
  (plus a grace period) without being completed.
"""
from __future__ import annotations

from datetime import timedelta

from django.conf import settings
from django.db import transaction
from django.utils import timezone

from apps.events import publisher, types

from .models import MentorSession, SessionStatus

# (field, lead-time, reminder label) for each reminder we send before a session.
_REMINDERS = (
    ("reminder_24h_sent_at", timedelta(hours=24), "24h"),
    ("reminder_1h_sent_at", timedelta(hours=1), "1h"),
)


def _emit_reminder(session: MentorSession, kind: str) -> None:
    """Request reminder notifications for both parties via the event bus."""
    publisher.publish_event(
        event_type=types.NOTIFICATION_REQUESTED,
        aggregate_type="mentor_session",
        aggregate_id=str(session.id),
        payload={
            "kind": "session_reminder",
            "lead": kind,
            "session_id": str(session.id),
            "topic": session.topic,
            "scheduled_start": session.scheduled_start.isoformat(),
            "mode": session.mode,
            "meeting_url": session.meeting_url,
            "recipient_user_ids": [str(session.student_id), str(session.mentor.user_id)],
        },
    )


def send_session_reminders(now=None) -> int:
    """Emit due 24h/1h reminders for upcoming confirmed sessions. Returns count sent."""
    now = now or timezone.now()
    sent = 0
    for field, lead, kind in _REMINDERS:
        due = (
            MentorSession.objects.select_related("mentor")
            .filter(
                status=SessionStatus.CONFIRMED,
                scheduled_start__gt=now,
                scheduled_start__lte=now + lead,
                **{f"{field}__isnull": True},
            )
        )
        for session in due:
            with transaction.atomic():
                _emit_reminder(session, kind)
                setattr(session, field, now)
                session.save(update_fields=[field, "updated_at"])
            sent += 1
    return sent


def flag_no_show_sessions(now=None) -> int:
    """Flag confirmed sessions whose end passed (+ grace) as no-show. Returns count."""
    now = now or timezone.now()
    grace = timedelta(hours=getattr(settings, "MENTORSHIP_NO_SHOW_GRACE_HOURS", 2))
    cutoff = now - grace

    stale = MentorSession.objects.select_related("mentor").filter(
        status=SessionStatus.CONFIRMED, scheduled_end__lt=cutoff
    )
    flagged = 0
    for session in stale:
        with transaction.atomic():
            session.status = SessionStatus.NO_SHOW
            session.cancelled_reason = "Auto-flagged: session ended without completion."
            session.save(update_fields=["status", "cancelled_reason", "updated_at"])
            publisher.publish_event(
                event_type=types.NOTIFICATION_REQUESTED,
                aggregate_type="mentor_session",
                aggregate_id=str(session.id),
                payload={
                    "kind": "session_no_show",
                    "session_id": str(session.id),
                    "recipient_user_ids": [
                        str(session.student_id),
                        str(session.mentor.user_id),
                    ],
                },
            )
        flagged += 1
    return flagged
