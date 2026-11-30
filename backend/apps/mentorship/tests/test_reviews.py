"""Reviews + endorsements (F-MNT-06/07): rating recompute, perms, idempotency."""
from __future__ import annotations

from datetime import timedelta
from decimal import Decimal

import pytest
from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework.test import APIClient

from apps.events import types
from apps.events.models import OutboxEvent
from apps.mentorship import reviews
from apps.mentorship.models import (
    MentorEndorsement,
    MentorSession,
    SessionReview,
    SessionStatus,
)

User = get_user_model()
pytestmark = pytest.mark.django_db


def _session(mentor, student_user, status=SessionStatus.COMPLETED):
    start = timezone.now() - timedelta(hours=2)
    return MentorSession.objects.create(
        mentor=mentor,
        student=student_user,
        scheduled_start=start,
        duration_minutes=30,
        topic="Career chat",
        status=status,
    )


# --- service: reviews -------------------------------------------------------

def test_submit_review_creates_and_recomputes_rating(mentor, student_user):
    session = _session(mentor, student_user)
    review = reviews.submit_review(session=session, student=student_user, rating=4, comment="Great")
    assert review.rating == 4
    mentor.refresh_from_db()
    assert mentor.average_rating == Decimal("4.00")


def test_rating_is_average_of_all_reviews(mentor, student_user):
    s1 = _session(mentor, student_user)
    reviews.submit_review(session=s1, student=student_user, rating=5)
    other = User.objects.create_user(
        email="s2@example.com", password="verylongpwd123", role="student"
    )
    s2 = _session(mentor, other)
    reviews.submit_review(session=s2, student=other, rating=2)
    mentor.refresh_from_db()
    assert mentor.average_rating == Decimal("3.50")


def test_cannot_review_unfinished_session(mentor, student_user):
    session = _session(mentor, student_user, status=SessionStatus.CONFIRMED)
    with pytest.raises(reviews.ReviewError):
        reviews.submit_review(session=session, student=student_user, rating=5)


def test_only_student_party_can_review(mentor, student_user):
    session = _session(mentor, student_user)
    intruder = User.objects.create_user(
        email="x@example.com", password="verylongpwd123", role="student"
    )
    with pytest.raises(reviews.ReviewError):
        reviews.submit_review(session=session, student=intruder, rating=5)


def test_duplicate_review_rejected(mentor, student_user):
    session = _session(mentor, student_user)
    reviews.submit_review(session=session, student=student_user, rating=5)
    with pytest.raises(reviews.ReviewError):
        reviews.submit_review(session=session, student=student_user, rating=1)


def test_submit_review_emits_event(mentor, student_user):
    session = _session(mentor, student_user)
    reviews.submit_review(session=session, student=student_user, rating=4)
    assert OutboxEvent.objects.filter(event_type=types.SESSION_REVIEWED).count() == 1


# --- service: endorsements --------------------------------------------------

def test_add_endorsement_creates(mentor, student_user):
    e = reviews.add_endorsement(mentor=mentor, endorser=student_user, skill="System Design")
    assert e.skill == "System Design"
    assert MentorEndorsement.objects.count() == 1


def test_duplicate_endorsement_rejected(mentor, student_user):
    reviews.add_endorsement(mentor=mentor, endorser=student_user, skill="Python")
    with pytest.raises(reviews.ReviewError):
        reviews.add_endorsement(mentor=mentor, endorser=student_user, skill="Python")


def test_cannot_endorse_self(mentor):
    with pytest.raises(reviews.ReviewError):
        reviews.add_endorsement(mentor=mentor, endorser=mentor.user, skill="Python")


# --- API --------------------------------------------------------------------

def test_student_submits_review_via_api(mentor, student_user):
    session = _session(mentor, student_user)
    c = APIClient()
    c.force_authenticate(user=student_user)
    resp = c.post(
        f"/api/mentorship/sessions/{session.id}/review/",
        {"rating": 5, "comment": "Excellent"},
        format="json",
    )
    assert resp.status_code == 201
    assert resp.data["rating"] == 5
    assert SessionReview.objects.filter(session=session).exists()


def test_review_list_is_public_to_authed_users(mentor, student_user):
    session = _session(mentor, student_user)
    reviews.submit_review(session=session, student=student_user, rating=4)
    c = APIClient()
    c.force_authenticate(user=student_user)
    resp = c.get(f"/api/mentorship/mentors/{mentor.id}/reviews/")
    assert resp.status_code == 200
    assert resp.data["count"] == 1


def test_endorse_via_api(mentor, student_user):
    c = APIClient()
    c.force_authenticate(user=student_user)
    resp = c.post(
        f"/api/mentorship/mentors/{mentor.id}/endorse/",
        {"skill": "Leadership"},
        format="json",
    )
    assert resp.status_code == 201
    resp2 = c.get(f"/api/mentorship/mentors/{mentor.id}/endorsements/")
    assert resp2.data["count"] == 1
