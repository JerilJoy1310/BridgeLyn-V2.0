"""Talent search + profile-view analytics (Phase 5)."""
from __future__ import annotations

import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from apps.discovery import service
from apps.discovery.models import ProfileView
from apps.events import types
from apps.events.models import OutboxEvent
from apps.recruiters.models import Company, RecruiterProfile
from apps.students.models import StudentProfile
from apps.verification.models import VerificationRequest, VerificationStatus

User = get_user_model()
pytestmark = pytest.mark.django_db


def _student(email, *, name="", skills=None, domains=None, institution=""):
    u = User.objects.create_user(
        email=email, password="verylongpwd123", role="student", full_name=name
    )
    StudentProfile.objects.create(
        user=u, skills=skills or [], target_domains=domains or [], institution=institution
    )
    return u


@pytest.fixture
def recruiter(db):
    u = User.objects.create_user(email="r@example.com", password="verylongpwd123", role="recruiter")
    company = Company.objects.create(name="Acme", domain="acme.com")
    RecruiterProfile.objects.create(user=u, company=company)
    return u


def _client(user):
    c = APIClient()
    c.force_authenticate(user=user)
    return c


# --- search -----------------------------------------------------------------

def test_search_by_skill_filter(recruiter):
    _student("a@example.com", name="Alice", skills=["python", "django"])
    _student("b@example.com", name="Bob", skills=["golang"])
    results = service.search_candidates(skills=["python"])
    assert [p.user.email for p in results] == ["a@example.com"]


def test_search_by_text_query_matches_name(recruiter):
    _student("a@example.com", name="Alice Sharma", institution="IIT Bombay")
    _student("b@example.com", name="Bob Lee", institution="NIT Trichy")
    results = list(service.search_candidates(q="Alice"))
    assert len(results) == 1 and results[0].user.email == "a@example.com"


def test_search_verified_filter(recruiter):
    a = _student("a@example.com", name="Alice")
    _student("b@example.com", name="Bob")
    VerificationRequest.objects.create(
        user=a, kind="professional", status=VerificationStatus.APPROVED
    )
    results = service.search_candidates(verified=True)
    assert [p.user_id for p in results] == [a.id]


def test_search_endpoint_recruiter_only(recruiter):
    _student("a@example.com", name="Alice", skills=["python"])
    assert _client(recruiter).get("/api/discovery/candidates/?skill=python").data["count"] == 1
    student = _student("s@example.com", name="S")
    assert _client(student).get("/api/discovery/candidates/").status_code == 403


# --- profile views ----------------------------------------------------------

def test_record_view_creates_and_emits(recruiter):
    target = _student("a@example.com", name="Alice")
    service.record_view(viewer=recruiter, viewed_user=target)
    assert ProfileView.objects.filter(viewed_user=target).count() == 1
    assert OutboxEvent.objects.filter(event_type=types.PROFILE_VIEWED).count() == 1


def test_record_view_deduped_per_day(recruiter):
    target = _student("a@example.com", name="Alice")
    service.record_view(viewer=recruiter, viewed_user=target)
    service.record_view(viewer=recruiter, viewed_user=target)
    assert ProfileView.objects.filter(viewed_user=target).count() == 1


def test_self_view_not_recorded():
    a = _student("a@example.com", name="Alice")
    service.record_view(viewer=a, viewed_user=a)
    assert ProfileView.objects.count() == 0


def test_candidate_detail_records_view(recruiter):
    target = _student("a@example.com", name="Alice", skills=["python"])
    resp = _client(recruiter).get(f"/api/discovery/candidates/{target.id}/")
    assert resp.status_code == 200
    assert resp.data["full_name"] == "Alice"
    assert ProfileView.objects.filter(viewed_user=target, viewer=recruiter).exists()


def test_who_viewed_me(recruiter):
    target = _student("a@example.com", name="Alice")
    service.record_view(viewer=recruiter, viewed_user=target)
    resp = _client(target).get("/api/discovery/profile-views/")
    assert resp.data["total"] == 1
    assert resp.data["viewers"][0]["viewer_role"] == "recruiter"
