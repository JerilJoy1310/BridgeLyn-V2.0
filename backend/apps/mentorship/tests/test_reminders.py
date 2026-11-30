"""Session reminders (24h/1h) + no-show automation sweeps (Phase 3)."""
from __future__ import annotations

from datetime import timedelta

import pytest
from django.utils import timezone

from apps.events import types
from apps.events.models import OutboxEvent
from apps.mentorship.models import MentorSession, SessionStatus
from apps.mentorship.reminders import flag_no_show_sessions, send_session_reminders

pytestmark = pytest.mark.django_db


def _session(mentor, student_user, *, start_delta, status=SessionStatus.CONFIRMED):
    start = timezone.now() + start_delta
    return MentorSession.objects.create(
        mentor=mentor,
        student=student_user,
        scheduled_start=start,
        duration_minutes=30,
        topic="Session",
        status=status,
    )


def _reminder_events():
    return OutboxEvent.objects.filter(event_type=types.NOTIFICATION_REQUESTED)


# --- reminders --------------------------------------------------------------

def test_24h_reminder_sent_once(mentor, student_user):
    s = _session(mentor, student_user, start_delta=timedelta(hours=23))
    assert send_session_reminders() == 1
    s.refresh_from_db()
    assert s.reminder_24h_sent_at is not None
    # idempotent — a second sweep does not resend.
    assert send_session_reminders() == 0


def test_1h_reminder_sent_when_close(mentor, student_user):
    s = _session(mentor, student_user, start_delta=timedelta(minutes=45))
    # within both windows → 24h + 1h both fire on first sweep.
    sent = send_session_reminders()
    s.refresh_from_db()
    assert s.reminder_1h_sent_at is not None
    assert sent == 2


def test_no_reminder_for_far_future(mentor, student_user):
    _session(mentor, student_user, start_delta=timedelta(days=3))
    assert send_session_reminders() == 0


def test_no_reminder_for_unconfirmed(mentor, student_user):
    _session(mentor, student_user, start_delta=timedelta(hours=2), status=SessionStatus.REQUESTED)
    assert send_session_reminders() == 0


def test_reminder_emits_notification_event(mentor, student_user):
    _session(mentor, student_user, start_delta=timedelta(hours=23))
    send_session_reminders()
    assert _reminder_events().count() == 1


# --- no-show ----------------------------------------------------------------

def test_no_show_flags_stale_confirmed(mentor, student_user):
    # ended ~3h ago (start 3h30m ago, 30m duration) → past the 2h grace.
    s = _session(mentor, student_user, start_delta=timedelta(hours=-3, minutes=-30))
    assert flag_no_show_sessions() == 1
    s.refresh_from_db()
    assert s.status == SessionStatus.NO_SHOW
    assert s.cancelled_reason


def test_no_show_respects_grace(mentor, student_user):
    # ended ~30m ago → within the 2h grace, not flagged yet.
    s = _session(mentor, student_user, start_delta=timedelta(hours=-1))
    assert flag_no_show_sessions() == 0
    s.refresh_from_db()
    assert s.status == SessionStatus.CONFIRMED


def test_no_show_ignores_completed(mentor, student_user):
    s = _session(
        mentor, student_user, start_delta=timedelta(hours=-5), status=SessionStatus.COMPLETED
    )
    assert flag_no_show_sessions() == 0
    s.refresh_from_db()
    assert s.status == SessionStatus.COMPLETED


def test_no_show_emits_notification_event(mentor, student_user):
    _session(mentor, student_user, start_delta=timedelta(hours=-4))
    flag_no_show_sessions()
    assert _reminder_events().count() == 1
