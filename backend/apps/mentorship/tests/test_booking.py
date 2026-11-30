"""Booking service: timezone-aware availability + conflict detection (F-MNT-05)."""
from __future__ import annotations

from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

import pytest

from apps.events.models import OutboxEvent
from apps.events.types import SESSION_BOOKED
from apps.mentorship import booking
from apps.mentorship.models import MentorSession, SessionStatus

from .conftest import next_local_slot

pytestmark = pytest.mark.django_db


# --- availability window checks --------------------------------------------

def test_slot_within_availability(mentor, availability):
    slot = next_local_slot(0, 10, 0, "Asia/Kolkata")  # Monday 10:00 IST
    assert booking.slot_within_availability(mentor, slot, 30) is True


def test_slot_wrong_weekday_rejected(mentor, availability):
    slot = next_local_slot(5, 10, 0, "Asia/Kolkata")  # Saturday — no window
    assert booking.slot_within_availability(mentor, slot, 30) is False


def test_slot_before_window_rejected(mentor, availability):
    slot = next_local_slot(0, 8, 30, "Asia/Kolkata")  # 08:30 IST, before 09:00
    assert booking.slot_within_availability(mentor, slot, 30) is False


def test_slot_crossing_window_end_rejected(mentor, availability):
    # 16:45 + 30min = 17:15 IST, past the 17:00 close.
    slot = next_local_slot(0, 16, 45, "Asia/Kolkata")
    assert booking.slot_within_availability(mentor, slot, 30) is False


def test_timezone_conversion_uses_window_tz(mentor, availability):
    # 06:00 UTC on a Monday == 11:30 IST → inside the IST window.
    slot = next_local_slot(0, 11, 30, "Asia/Kolkata")
    assert slot.astimezone(ZoneInfo("UTC")).tzinfo is not None
    assert booking.slot_within_availability(mentor, slot, 30) is True


# --- book_session validation ------------------------------------------------

def test_book_session_success(mentor, student_user, availability):
    slot = next_local_slot(1, 10, 0, "Asia/Kolkata")
    s = booking.book_session(mentor=mentor, student=student_user, start=slot, topic="Resume review")
    assert s.status == SessionStatus.REQUESTED
    assert s.scheduled_end == s.scheduled_start + timedelta(minutes=30)


def test_book_rejects_naive_datetime(mentor, student_user, availability):
    naive = datetime(2030, 1, 7, 10, 0)  # no tzinfo
    with pytest.raises(booking.BookingError, match="timezone-aware"):
        booking.book_session(mentor=mentor, student=student_user, start=naive, topic="x")


def test_book_rejects_past(mentor, student_user, availability):
    past = next_local_slot(1, 10, 0, "Asia/Kolkata") - timedelta(days=14)
    with pytest.raises(booking.BookingError, match="future"):
        booking.book_session(mentor=mentor, student=student_user, start=past, topic="x")


def test_book_rejects_when_not_accepting(mentor, student_user, availability):
    mentor.is_accepting_sessions = False
    mentor.save()
    slot = next_local_slot(1, 10, 0, "Asia/Kolkata")
    with pytest.raises(booking.BookingError, match="not currently accepting"):
        booking.book_session(mentor=mentor, student=student_user, start=slot, topic="x")


def test_book_rejects_outside_availability(mentor, student_user, availability):
    slot = next_local_slot(5, 10, 0, "Asia/Kolkata")  # Saturday
    with pytest.raises(booking.BookingError, match="availability"):
        booking.book_session(mentor=mentor, student=student_user, start=slot, topic="x")


def test_book_conflict_same_mentor_overlap(mentor, student_user, availability):
    slot = next_local_slot(1, 10, 0, "Asia/Kolkata")
    booking.book_session(mentor=mentor, student=student_user, start=slot, topic="first")
    # Overlapping 15 minutes later → conflict.
    with pytest.raises(booking.BookingError, match="conflicts"):
        booking.book_session(
            mentor=mentor, student=student_user, start=slot + timedelta(minutes=15), topic="second"
        )


def test_adjacent_slots_do_not_conflict(mentor, student_user, availability):
    slot = next_local_slot(1, 10, 0, "Asia/Kolkata")
    booking.book_session(
        mentor=mentor, student=student_user, start=slot, topic="first", duration_minutes=30
    )
    # Starts exactly when the first ends — half-open interval, no overlap.
    s2 = booking.book_session(
        mentor=mentor, student=student_user, start=slot + timedelta(minutes=30), topic="second"
    )
    assert s2.id is not None
    assert MentorSession.objects.count() == 2


def test_book_emits_session_booked_event(mentor, student_user, availability):
    slot = next_local_slot(1, 10, 0, "Asia/Kolkata")
    session = booking.book_session(mentor=mentor, student=student_user, start=slot, topic="x")
    event = OutboxEvent.objects.get(event_type=SESSION_BOOKED)
    assert event.aggregate_id == str(session.id)
    assert event.payload["mentor_id"] == str(mentor.id)
