"""Mentor application + verification workflow tests."""
from __future__ import annotations

import pytest
from django.urls import reverse

from apps.accounts.models import UserRole
from apps.accounts.tests.factories import StudentUserFactory, SuperAdminUserFactory
from apps.mentors.models import ApplicationStatus, MentorApplication, MentorProfile

pytestmark = pytest.mark.django_db


def _valid_application_payload() -> dict:
    return {
        "linkedin_url": "https://linkedin.com/in/mentor",
        "current_title": "Staff Engineer",
        "current_company": "Acme",
        "years_of_experience": 8,
        "primary_domain": "software_engineering",
        "secondary_domains": ["ai_ml"],
        "bio": "Helping students succeed.",
        "motivation": "Pay it forward.",
    }


def test_authenticated_user_can_apply_to_be_mentor(auth_client):
    user = StudentUserFactory()  # currently a student
    client = auth_client(user)
    res = client.post(reverse("mentors:apply"), _valid_application_payload(), format="json")
    assert res.status_code == 201
    user.refresh_from_db()
    assert user.role == UserRole.MENTOR
    application = MentorApplication.objects.get(user=user)
    assert application.status == ApplicationStatus.PENDING


def test_duplicate_application_rejected(auth_client):
    user = StudentUserFactory()
    client = auth_client(user)
    client.post(reverse("mentors:apply"), _valid_application_payload(), format="json")
    res = client.post(reverse("mentors:apply"), _valid_application_payload(), format="json")
    assert res.status_code == 409


def test_super_admin_can_list_pending_queue(auth_client):
    applicant = StudentUserFactory()
    MentorApplication.objects.create(
        user=applicant,
        linkedin_url="https://linkedin.com/in/x",
        current_title="SE",
        current_company="A",
        years_of_experience=5,
        primary_domain="software_engineering",
    )
    admin = SuperAdminUserFactory()
    client = auth_client(admin)
    res = client.get(reverse("admin_panel:mentor-queue"))
    assert res.status_code == 200
    assert res.data["count"] == 1


def test_super_admin_approve_creates_mentor_profile(auth_client):
    applicant = StudentUserFactory()
    application = MentorApplication.objects.create(
        user=applicant,
        linkedin_url="https://linkedin.com/in/x",
        current_title="SE",
        current_company="A",
        years_of_experience=5,
        primary_domain="software_engineering",
    )
    admin = SuperAdminUserFactory()
    client = auth_client(admin)
    res = client.post(
        reverse("admin_panel:mentor-decision", kwargs={"application_id": application.id}),
        {"decision": "approve", "notes": "lgtm"},
        format="json",
    )
    assert res.status_code == 200
    application.refresh_from_db()
    assert application.status == ApplicationStatus.APPROVED
    assert MentorProfile.objects.filter(user=applicant, is_verified=True).exists()


def test_super_admin_reject_does_not_create_profile(auth_client):
    applicant = StudentUserFactory()
    application = MentorApplication.objects.create(
        user=applicant,
        linkedin_url="https://linkedin.com/in/x",
        current_title="SE",
        current_company="A",
        years_of_experience=5,
        primary_domain="software_engineering",
    )
    admin = SuperAdminUserFactory()
    client = auth_client(admin)
    res = client.post(
        reverse("admin_panel:mentor-decision", kwargs={"application_id": application.id}),
        {"decision": "reject", "notes": "insufficient experience"},
        format="json",
    )
    assert res.status_code == 200
    application.refresh_from_db()
    assert application.status == ApplicationStatus.REJECTED
    assert not MentorProfile.objects.filter(user=applicant).exists()


def test_non_admin_cannot_review_application(auth_client):
    applicant = StudentUserFactory()
    application = MentorApplication.objects.create(
        user=applicant,
        linkedin_url="https://linkedin.com/in/x",
        current_title="SE",
        current_company="A",
        years_of_experience=5,
        primary_domain="software_engineering",
    )
    other_student = StudentUserFactory()
    client = auth_client(other_student)
    res = client.post(
        reverse("admin_panel:mentor-decision", kwargs={"application_id": application.id}),
        {"decision": "approve"},
        format="json",
    )
    assert res.status_code == 403
