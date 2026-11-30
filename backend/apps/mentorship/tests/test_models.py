"""MentorSession model behaviour."""
from __future__ import annotations

from datetime import timedelta

import pytest
from django.utils import timezone

from apps.mentorship.models import MentorSession, SessionStatus

pytestmark = pytest.mark.django_db


def _session(mentor, student_user, **kw):
    defaults = dict(
        mentor=mentor,
        student=student_user,
        scheduled_start=timezone.now() + timedelta(days=1),
        duration_minutes=30,
        topic="Career chat",
    )
    defaults.update(kw)
    return MentorSession.objects.create(**defaults)


def test_scheduled_end_is_derived_from_duration(mentor, student_user):
    s = _session(mentor, student_user, duration_minutes=45)
    assert s.scheduled_end == s.scheduled_start + timedelta(minutes=45)


def test_is_active_reflects_status(mentor, student_user):
    s = _session(mentor, student_user)
    assert s.is_active is True  # REQUESTED
    s.status = SessionStatus.CANCELLED
    s.save()
    assert s.is_active is False


def test_is_past(mentor, student_user):
    past = _session(
        mentor, student_user, scheduled_start=timezone.now() - timedelta(hours=2)
    )
    future = _session(mentor, student_user)
    assert past.is_past is True
    assert future.is_past is False
