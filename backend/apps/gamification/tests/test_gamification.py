"""Gamification: XP award idempotency, levels, handlers, leaderboard API."""
from __future__ import annotations

import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from apps.events import types
from apps.events.consumer import Event
from apps.gamification import handlers, service
from apps.gamification.levels import level_for_xp
from apps.gamification.models import XPAward, XPProfile
from apps.mentors.models import ExpertiseDomain, MentorProfile

User = get_user_model()
pytestmark = pytest.mark.django_db


@pytest.fixture
def user(db):
    return User.objects.create_user(
        email="u@example.com", password="verylongpwd123", role="student"
    )


# --- levels -----------------------------------------------------------------

@pytest.mark.parametrize(
    "xp,expected",
    [(0, 1), (99, 1), (100, 2), (250, 3), (500, 4), (999, 4), (1000, 5), (9999, 8)],
)
def test_level_for_xp(xp, expected):
    assert level_for_xp(xp) == expected


# --- service ----------------------------------------------------------------

def test_award_xp_creates_and_increments(user):
    award, created = service.award_xp(
        user_id=user.id, points=30, reason="x", event_id="e1"
    )
    assert created is True
    profile = XPProfile.objects.get(user=user)
    assert profile.total_xp == 30
    assert profile.level == 1


def test_award_xp_is_idempotent_per_event(user):
    service.award_xp(user_id=user.id, points=30, reason="x", event_id="e1")
    award, created = service.award_xp(user_id=user.id, points=30, reason="x", event_id="e1")
    assert created is False
    assert XPAward.objects.filter(user=user).count() == 1
    assert XPProfile.objects.get(user=user).total_xp == 30


def test_award_xp_accumulates_and_levels_up(user):
    service.award_xp(user_id=user.id, points=80, reason="x", event_id="e1")
    service.award_xp(user_id=user.id, points=50, reason="y", event_id="e2")
    profile = XPProfile.objects.get(user=user)
    assert profile.total_xp == 130
    assert profile.level == 2  # crossed 100


def test_award_xp_rejects_nonpositive(user):
    with pytest.raises(ValueError):
        service.award_xp(user_id=user.id, points=0, reason="x", event_id="e1")


# --- handlers ---------------------------------------------------------------

def _event(event_type, payload, event_id="evt-1"):
    return Event(
        id=event_id,
        type=event_type,
        aggregate_type="mentor_session",
        aggregate_id="agg",
        payload=payload,
    )


def test_session_attended_awards_both_parties(db):
    mentor_user = User.objects.create_user(
        email="m@example.com", password="verylongpwd123", role="mentor"
    )
    mentor = MentorProfile.objects.create(
        user=mentor_user, primary_domain=ExpertiseDomain.SOFTWARE_ENGINEERING
    )
    student = User.objects.create_user(
        email="s@example.com", password="verylongpwd123", role="student"
    )
    handlers.award_session_attended(
        _event(types.SESSION_ATTENDED, {"mentor_id": str(mentor.id), "student_id": str(student.id)})
    )
    assert XPProfile.objects.get(user=student).total_xp == handlers.XP_SESSION_STUDENT
    assert XPProfile.objects.get(user=mentor_user).total_xp == handlers.XP_SESSION_MENTOR


def test_session_attended_redelivery_is_noop(db):
    student = User.objects.create_user(
        email="s2@example.com", password="verylongpwd123", role="student"
    )
    ev = _event(types.SESSION_ATTENDED, {"mentor_id": "", "student_id": str(student.id)})
    handlers.award_session_attended(ev)
    handlers.award_session_attended(ev)  # same event id
    assert XPProfile.objects.get(user=student).total_xp == handlers.XP_SESSION_STUDENT


def test_session_reviewed_awards_student(user):
    handlers.award_session_reviewed(
        _event(types.SESSION_REVIEWED, {"student_id": str(user.id), "rating": 5})
    )
    assert XPProfile.objects.get(user=user).total_xp == handlers.XP_REVIEW_AUTHOR


def test_post_created_awards_author(user):
    handlers.award_post_created(
        _event(types.POST_CREATED, {"author_id": str(user.id), "post_id": "p1"})
    )
    assert XPProfile.objects.get(user=user).total_xp == handlers.XP_POST_CREATED


def test_post_liked_awards_author_not_self(user):
    other = User.objects.create_user(
        email="liker@example.com", password="verylongpwd123", role="student"
    )
    # someone else likes -> author earns
    handlers.award_post_liked(
        _event(types.POST_LIKED, {"author_id": str(user.id), "liker_id": str(other.id)})
    )
    assert XPProfile.objects.get(user=user).total_xp == handlers.XP_POST_LIKED_AUTHOR
    # self-like -> no XP
    handlers.award_post_liked(
        _event(
            types.POST_LIKED,
            {"author_id": str(user.id), "liker_id": str(user.id)},
            event_id="self-like",
        )
    )
    assert XPProfile.objects.get(user=user).total_xp == handlers.XP_POST_LIKED_AUTHOR


# --- API --------------------------------------------------------------------

def test_leaderboard_orders_by_xp(db):
    a = User.objects.create_user(email="a@example.com", password="verylongpwd123", role="student")
    b = User.objects.create_user(email="b@example.com", password="verylongpwd123", role="student")
    service.award_xp(user_id=a.id, points=50, reason="x", event_id="e1")
    service.award_xp(user_id=b.id, points=200, reason="x", event_id="e2")
    client = APIClient()
    client.force_authenticate(user=a)
    resp = client.get("/api/gamification/leaderboard/")
    assert resp.status_code == 200
    assert [row["total_xp"] for row in resp.data] == [200, 50]
    assert resp.data[0]["rank"] == 1


def test_me_endpoint_reports_rank(db):
    a = User.objects.create_user(email="a2@example.com", password="verylongpwd123", role="student")
    b = User.objects.create_user(email="b2@example.com", password="verylongpwd123", role="student")
    service.award_xp(user_id=b.id, points=200, reason="x", event_id="e1")
    service.award_xp(user_id=a.id, points=50, reason="x", event_id="e2")
    client = APIClient()
    client.force_authenticate(user=a)
    resp = client.get("/api/gamification/me/")
    assert resp.status_code == 200
    assert resp.data["total_xp"] == 50
    assert resp.data["rank"] == 2
    assert resp.data["xp_to_next_level"] == 50  # 100 - 50


def test_me_endpoint_for_new_user(user):
    client = APIClient()
    client.force_authenticate(user=user)
    resp = client.get("/api/gamification/me/")
    assert resp.status_code == 200
    assert resp.data["total_xp"] == 0
    assert resp.data["level"] == 1
