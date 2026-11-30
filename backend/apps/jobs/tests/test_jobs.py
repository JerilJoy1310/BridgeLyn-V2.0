"""Jobs board: posting, applying, recruiter pipeline, notifications fan-out."""
from __future__ import annotations

import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from apps.events import types
from apps.events.models import OutboxEvent
from apps.jobs import service
from apps.jobs.models import ApplicationStatus
from apps.recruiters.models import Company, RecruiterProfile

User = get_user_model()
pytestmark = pytest.mark.django_db


@pytest.fixture
def recruiter(db):
    user = User.objects.create_user(
        email="r@example.com", password="verylongpwd123", role="recruiter"
    )
    company = Company.objects.create(name="Acme", domain="acme.com")
    RecruiterProfile.objects.create(user=user, company=company)
    return user


@pytest.fixture
def recruiter_profile(recruiter):
    return RecruiterProfile.objects.get(user=recruiter)


@pytest.fixture
def student(db):
    return User.objects.create_user(
        email="s@example.com", password="verylongpwd123", role="student"
    )


def _client(user):
    c = APIClient()
    c.force_authenticate(user=user)
    return c


# --- service ----------------------------------------------------------------

def test_post_job_emits_event(recruiter_profile):
    job = service.post_job(recruiter_profile=recruiter_profile, title="Backend Engineer")
    assert job.company_id == recruiter_profile.company_id
    assert OutboxEvent.objects.filter(event_type=types.JOB_POSTED).count() == 1


def test_apply_creates_application_and_event(recruiter_profile, student):
    job = service.post_job(recruiter_profile=recruiter_profile, title="X")
    app = service.apply_to_job(job=job, applicant=student, cover_note="pick me")
    assert app.status == ApplicationStatus.APPLIED
    assert OutboxEvent.objects.filter(event_type=types.JOB_APPLICATION_SUBMITTED).count() == 1


def test_duplicate_application_rejected(recruiter_profile, student):
    job = service.post_job(recruiter_profile=recruiter_profile, title="X")
    service.apply_to_job(job=job, applicant=student)
    with pytest.raises(service.JobError):
        service.apply_to_job(job=job, applicant=student)


def test_cannot_apply_to_closed_job(recruiter_profile, student):
    job = service.post_job(recruiter_profile=recruiter_profile, title="X")
    job.is_open = False
    job.save(update_fields=["is_open"])
    with pytest.raises(service.JobError):
        service.apply_to_job(job=job, applicant=student)


def test_status_change_emits_event(recruiter_profile, student):
    job = service.post_job(recruiter_profile=recruiter_profile, title="X")
    app = service.apply_to_job(job=job, applicant=student)
    service.set_application_status(application=app, status=ApplicationStatus.SHORTLISTED)
    app.refresh_from_db()
    assert app.status == ApplicationStatus.SHORTLISTED
    assert OutboxEvent.objects.filter(event_type=types.JOB_APPLICATION_STATUS_CHANGED).count() == 1


# --- API --------------------------------------------------------------------

def test_recruiter_posts_and_lists_own_jobs(recruiter):
    c = _client(recruiter)
    resp = c.post("/api/jobs/", {"title": "Data Scientist", "skills": ["python"]}, format="json")
    assert resp.status_code == 201
    assert c.get("/api/jobs/mine/").data["count"] == 1


def test_student_cannot_post_job(student):
    resp = _client(student).post("/api/jobs/", {"title": "Nope"}, format="json")
    assert resp.status_code == 403


def test_browse_filters_by_skill(recruiter_profile, student):
    service.post_job(recruiter_profile=recruiter_profile, title="Py role", skills=["python"])
    service.post_job(recruiter_profile=recruiter_profile, title="JS role", skills=["javascript"])
    c = _client(student)
    assert c.get("/api/jobs/?skill=python").data["count"] == 1


def test_student_applies_and_tracks(recruiter_profile, student):
    job = service.post_job(recruiter_profile=recruiter_profile, title="X")
    c = _client(student)
    resp = c.post(f"/api/jobs/{job.id}/apply/", {"cover_note": "hi"}, format="json")
    assert resp.status_code == 201
    assert c.get("/api/jobs/my-applications/").data["count"] == 1


def test_recruiter_sees_applicants_and_sets_status(recruiter, recruiter_profile, student):
    job = service.post_job(recruiter_profile=recruiter_profile, title="X")
    app = service.apply_to_job(job=job, applicant=student)
    c = _client(recruiter)
    assert c.get(f"/api/jobs/{job.id}/applications/").data["count"] == 1
    resp = c.post(
        f"/api/jobs/applications/{app.id}/status/", {"status": "shortlisted"}, format="json"
    )
    assert resp.status_code == 200 and resp.data["status"] == "shortlisted"


def test_recruiter_cannot_touch_other_company_applications(recruiter_profile, student):
    job = service.post_job(recruiter_profile=recruiter_profile, title="X")
    app = service.apply_to_job(job=job, applicant=student)
    other = User.objects.create_user(
        email="r2@example.com", password="verylongpwd123", role="recruiter"
    )
    RecruiterProfile.objects.create(
        user=other, company=Company.objects.create(name="Other", domain="other.com")
    )
    resp = _client(other).post(
        f"/api/jobs/applications/{app.id}/status/", {"status": "rejected"}, format="json"
    )
    assert resp.status_code == 404
