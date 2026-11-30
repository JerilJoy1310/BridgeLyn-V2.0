"""Booking service: timezone-aware availability + conflict checks (Phase 3, F-MNT-05).

All instants are timezone-aware UTC. Availability windows are stored in the
mentor's local timezone, so a candidate instant is converted into that timezone
before its weekday + time are compared. Conflict detection is a half-open
interval overlap ([start, end)) against the mentor's and student's active
sessions, run inside a row-locked transaction so two concurrent bookings can't
both win the same slot.

Emits ``session.booked`` on the event bus (ADR-015) so downstream consumers
(notifications, gamification, reminders) react without coupling to this module.
"""
from __future__ import annotations

from datetime import datetime, timedelta
from zoneinfo import ZoneInfo

from django.db import transaction
from django.utils import timezone

from apps.events import publisher, types
from apps.mentors.models import MentorProfile

from .models import ACTIVE_SESSION_STATUSES, MentorSession, SessionMode


class BookingError(Exception):
    """Raised when a session cannot be booked (validation/conflict)."""


def _as_utc(start: datetime) -> datetime:
    """Normalise an aware datetime to UTC; reject naive datetimes."""
    if timezone.is_naive(start):
        raise BookingError("scheduled_start must be timezone-aware")
    return start.astimezone(ZoneInfo("UTC"))


def slot_within_availability(
    mentor: MentorProfile, start: datetime, duration_minutes: int
) -> bool:
    """True if [start, start+duration) fits entirely inside one active window.

    The candidate instant is converted into each window's timezone; the whole
    session must land on the same local day and inside the window's time range.
    """
    start_utc = _as_utc(start)
    end_utc = start_utc + timedelta(minutes=duration_minutes)

    for window in mentor.availabilities.filter(is_active=True):
        tz = ZoneInfo(window.timezone)
        local_start = start_utc.astimezone(tz)
        local_end = end_utc.astimezone(tz)
        # Must not cross local midnight, match the window's weekday, and fit the range.
        if local_start.date() != local_end.date():
            continue
        if local_start.weekday() != window.weekday:
            continue
        if local_start.time() >= window.start_time and local_end.time() <= window.end_time:
            return True
    return False


def _overlap_qs(qs, start_utc: datetime, end_utc: datetime):
    """Half-open overlap: existing.start < new.end AND existing.end > new.start."""
    return qs.filter(
        status__in=ACTIVE_SESSION_STATUSES,
        scheduled_start__lt=end_utc,
        scheduled_end__gt=start_utc,
    )


def has_conflict(
    mentor: MentorProfile,
    student,
    start: datetime,
    duration_minutes: int,
    *,
    exclude_session_id=None,
) -> bool:
    """True if the slot overlaps an active session for the mentor or the student."""
    start_utc = _as_utc(start)
    end_utc = start_utc + timedelta(minutes=duration_minutes)

    mentor_qs = MentorSession.objects.filter(mentor=mentor)
    student_qs = MentorSession.objects.filter(student=student)
    if exclude_session_id is not None:
        mentor_qs = mentor_qs.exclude(id=exclude_session_id)
        student_qs = student_qs.exclude(id=exclude_session_id)

    return (
        _overlap_qs(mentor_qs, start_utc, end_utc).exists()
        or _overlap_qs(student_qs, start_utc, end_utc).exists()
    )


def book_session(
    *,
    mentor: MentorProfile,
    student,
    start: datetime,
    duration_minutes: int = 30,
    mode: str = SessionMode.VIRTUAL,
    topic: str,
    student_notes: str = "",
) -> MentorSession:
    """Validate and create a session in REQUESTED status. Raises BookingError.

    Validation order: mentor accepting → future start → inside availability →
    no overlap (re-checked under a row lock). Publishes ``session.booked``.
    """
    if not mentor.is_accepting_sessions:
        raise BookingError("This mentor is not currently accepting sessions.")
    if duration_minutes <= 0:
        raise BookingError("duration_minutes must be positive.")

    start_utc = _as_utc(start)
    if start_utc <= timezone.now():
        raise BookingError("Sessions must be scheduled in the future.")

    if not slot_within_availability(mentor, start_utc, duration_minutes):
        raise BookingError("The requested time is outside the mentor's availability.")

    with transaction.atomic():
        # Lock the mentor's active sessions so a concurrent booking can't slip a
        # conflicting slot in between the check and the insert.
        list(
            MentorSession.objects.select_for_update()
            .filter(mentor=mentor, status__in=ACTIVE_SESSION_STATUSES)
        )
        if has_conflict(mentor, student, start_utc, duration_minutes):
            raise BookingError("The requested time conflicts with an existing session.")

        session = MentorSession.objects.create(
            mentor=mentor,
            student=student,
            scheduled_start=start_utc,
            duration_minutes=duration_minutes,
            mode=mode,
            topic=topic,
            student_notes=student_notes,
        )
        publisher.publish_event(
            event_type=types.SESSION_BOOKED,
            aggregate_type="mentor_session",
            aggregate_id=str(session.id),
            payload={
                "mentor_id": str(mentor.id),
                "student_id": str(student.id),
                "scheduled_start": start_utc.isoformat(),
                "mode": mode,
            },
        )
    return session
