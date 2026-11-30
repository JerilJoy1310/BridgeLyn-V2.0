"""Daily.co room creation — mock fallback + confirm wiring (F-MNT-01)."""
from __future__ import annotations

import pytest

from apps.mentorship import lifecycle, video
from apps.mentorship.models import SessionMode, SessionStatus

from .conftest import next_local_slot

pytestmark = pytest.mark.django_db


def test_mock_room_when_no_key(settings):
    settings.DAILY_API_KEY = ""
    url, mocked = video.create_room(session_id="abc")
    assert mocked is True
    assert "abc" in url


def test_confirming_virtual_session_sets_meeting_url(mentor, student_user, availability, settings):
    settings.DAILY_API_KEY = ""  # mock mode
    from apps.mentorship import booking

    slot = next_local_slot(1, 10, 0, "Asia/Kolkata")
    session = booking.book_session(
        mentor=mentor, student=student_user, start=slot, mode=SessionMode.VIRTUAL, topic="x"
    )
    lifecycle.transition_session(session=session, action="confirm", actor=mentor.user)
    session.refresh_from_db()
    assert session.status == SessionStatus.CONFIRMED
    assert session.meeting_url  # mock room URL was set


def test_confirming_phone_session_has_no_meeting_url(mentor, student_user, availability):
    from apps.mentorship import booking

    slot = next_local_slot(2, 11, 0, "Asia/Kolkata")
    session = booking.book_session(
        mentor=mentor, student=student_user, start=slot, mode=SessionMode.PHONE, topic="x"
    )
    lifecycle.transition_session(session=session, action="confirm", actor=mentor.user)
    session.refresh_from_db()
    assert session.meeting_url == ""
