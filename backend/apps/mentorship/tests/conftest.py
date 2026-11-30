"""Shared fixtures + helpers for mentorship tests."""
from __future__ import annotations

from datetime import datetime, time, timedelta
from zoneinfo import ZoneInfo

import pytest
from django.contrib.auth import get_user_model
from django.utils import timezone

from apps.mentors.models import ExpertiseDomain, MentorProfile
from apps.mentorship.models import MentorAvailability

User = get_user_model()


@pytest.fixture
def mentor_user(db):
    return User.objects.create_user(
        email="mentor@example.com", password="verylongpwd123", role="mentor"
    )


@pytest.fixture
def mentor(mentor_user):
    return MentorProfile.objects.create(
        user=mentor_user,
        primary_domain=ExpertiseDomain.SOFTWARE_ENGINEERING,
        is_accepting_sessions=True,
    )


@pytest.fixture
def student_user(db):
    return User.objects.create_user(
        email="student@example.com", password="verylongpwd123", role="student"
    )


@pytest.fixture
def availability(mentor):
    """Mon–Fri 09:00–17:00 Asia/Kolkata."""
    windows = [
        MentorAvailability(
            mentor=mentor,
            weekday=wd,
            start_time=time(9, 0),
            end_time=time(17, 0),
            timezone="Asia/Kolkata",
        )
        for wd in range(5)  # Mon..Fri
    ]
    return MentorAvailability.objects.bulk_create(windows)


def next_local_slot(weekday: int, hour: int, minute: int, tz: str) -> datetime:
    """Next future aware-UTC instant matching <weekday> <hour:minute> in <tz>.

    Deterministic helper so booking tests don't depend on the current day.
    """
    zone = ZoneInfo(tz)
    now_local = timezone.now().astimezone(zone)
    days_ahead = (weekday - now_local.weekday()) % 7
    candidate = now_local.replace(hour=hour, minute=minute, second=0, microsecond=0) + timedelta(
        days=days_ahead
    )
    if candidate <= now_local:
        candidate += timedelta(days=7)
    return candidate.astimezone(ZoneInfo("UTC"))
