"""Student onboarding + dashboard tests."""
from __future__ import annotations

import pytest
from django.urls import reverse

from apps.accounts.tests.factories import (
    MentorUserFactory,
    StudentUserFactory,
)

pytestmark = pytest.mark.django_db


def test_dashboard_requires_student_role(auth_client):
    mentor = MentorUserFactory()
    client = auth_client(mentor)
    res = client.get(reverse("students:dashboard"))
    assert res.status_code == 403


def test_dashboard_creates_profile_on_demand(auth_client):
    student = StudentUserFactory()
    client = auth_client(student)
    res = client.get(reverse("students:dashboard"))
    assert res.status_code == 200
    assert res.data["onboarding_completed"] is False
    assert res.data["xp"] == 0


def test_onboarding_marks_profile_complete(auth_client):
    student = StudentUserFactory()
    client = auth_client(student)
    payload = {
        "institution": "IIT Madras",
        "education_level": "undergrad",
        "graduation_year": 2027,
        "target_roles": ["software engineer", "ml engineer"],
        "target_domains": ["ai_ml"],
        "skills": ["python", "react", "postgres"],
        "interests": ["open source", "startups"],
    }
    res = client.post(reverse("students:onboarding"), payload, format="json")
    assert res.status_code == 200
    assert res.data["onboarding_completed"] is True
    assert res.data["institution"] == "IIT Madras"
    assert "python" in res.data["skills"]
