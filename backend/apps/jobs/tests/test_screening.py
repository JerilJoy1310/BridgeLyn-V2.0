"""Recruiter AI screening (mock mode — no provider key in tests)."""
from __future__ import annotations

import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from apps.jobs import screening, service
from apps.recruiters.models import Company, RecruiterProfile
from apps.students.models import StudentProfile

User = get_user_model()
pytestmark = pytest.mark.django_db


@pytest.fixture
def recruiter_profile(db):
    user = User.objects.create_user(
        email="r@example.com", password="verylongpwd123", role="recruiter"
    )
    company = Company.objects.create(name="Acme", domain="acme.com")
    return RecruiterProfile.objects.create(user=user, company=company)


@pytest.fixture
def student(db):
    user = User.objects.create_user(
        email="s@example.com", password="verylongpwd123", role="student"
    )
    StudentProfile.objects.create(user=user, skills=["python", "django"])
    return user


def test_screening_scores_higher_with_skill_overlap(recruiter_profile, student):
    strong = service.post_job(
        recruiter_profile=recruiter_profile, title="Py", skills=["python", "django"]
    )
    weak = service.post_job(
        recruiter_profile=recruiter_profile, title="Go", skills=["golang", "k8s"]
    )
    strong_app = service.apply_to_job(job=strong, applicant=student)
    weak_app = service.apply_to_job(job=weak, applicant=student)

    screening.screen_application(strong_app)
    screening.screen_application(weak_app)
    strong_app.refresh_from_db()
    weak_app.refresh_from_db()

    assert strong_app.ai_score > weak_app.ai_score
    assert strong_app.ai_details["recommendation"] == "interview"
    assert strong_app.ai_details["mocked"] is True
    assert weak_app.ai_details["concerns"]  # missing skills surfaced


def test_screen_endpoint(recruiter_profile, student):
    job = service.post_job(recruiter_profile=recruiter_profile, title="Py", skills=["python"])
    app = service.apply_to_job(job=job, applicant=student)
    client = APIClient()
    client.force_authenticate(user=recruiter_profile.user)
    resp = client.post(f"/api/jobs/applications/{app.id}/screen/")
    assert resp.status_code == 200
    assert resp.data["ai_score"] is not None
    assert "recommendation" in resp.data["ai_details"]


def test_screen_other_company_application_404(recruiter_profile, student):
    job = service.post_job(recruiter_profile=recruiter_profile, title="Py", skills=["python"])
    app = service.apply_to_job(job=job, applicant=student)
    other = User.objects.create_user(
        email="r2@example.com", password="verylongpwd123", role="recruiter"
    )
    RecruiterProfile.objects.create(
        user=other, company=Company.objects.create(name="Other", domain="other.com")
    )
    client = APIClient()
    client.force_authenticate(user=other)
    assert client.post(f"/api/jobs/applications/{app.id}/screen/").status_code == 404
