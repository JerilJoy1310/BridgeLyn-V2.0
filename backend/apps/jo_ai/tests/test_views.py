"""Jo endpoint tests — exercise mock-mode LLM end to end."""
from __future__ import annotations

import pytest
from django.urls import reverse

from apps.accounts.tests.factories import RecruiterUserFactory, StudentUserFactory
from apps.jo_ai.models import CareerRoadmap, SkillGapReport

pytestmark = pytest.mark.django_db


def test_roadmap_returns_structured_payload(auth_client):
    student = StudentUserFactory()
    client = auth_client(student)
    res = client.post(
        reverse("jo_ai:roadmap"),
        {
            "target_role": "ML Engineer",
            "current_skills": ["python", "pytorch"],
            "goals": "Break into product company ML team",
            "experience_summary": "3rd year CSE student, 2 ML projects shipped",
        },
        format="json",
    )
    assert res.status_code == 201
    assert res.data["target_role"] == "ML Engineer"
    payload = res.data["payload"]
    assert len(payload["milestones"]) >= 3
    assert res.data["mocked"] is True  # no API key configured in test env
    assert CareerRoadmap.objects.filter(student=student).count() == 1


def test_skill_gap_returns_readiness_score(auth_client):
    student = StudentUserFactory()
    client = auth_client(student)
    res = client.post(
        reverse("jo_ai:skill-gap"),
        {
            "target_role": "Backend Engineer",
            "current_skills": ["python", "django"],
            "jd_excerpt": "Owns service design, Postgres, observability.",
        },
        format="json",
    )
    assert res.status_code == 201
    assert 0 <= res.data["overall_readiness"] <= 100
    assert SkillGapReport.objects.filter(student=student).count() == 1


def test_resume_advice_returns_text(auth_client):
    student = StudentUserFactory()
    client = auth_client(student)
    res = client.post(
        reverse("jo_ai:resume-advice"),
        {
            "resume_text": "John Doe. CS undergrad. Worked on apps.",
            "target_role": "Software Engineer",
        },
        format="json",
    )
    assert res.status_code == 200
    assert "advice" in res.data
    assert len(res.data["advice"]) > 0


def test_non_student_cannot_call_jo(auth_client):
    recruiter = RecruiterUserFactory()
    client = auth_client(recruiter)
    res = client.post(
        reverse("jo_ai:roadmap"),
        {"target_role": "X", "current_skills": []},
        format="json",
    )
    assert res.status_code == 403


def test_roadmap_validation_rejects_missing_role(auth_client):
    student = StudentUserFactory()
    client = auth_client(student)
    res = client.post(reverse("jo_ai:roadmap"), {"current_skills": []}, format="json")
    assert res.status_code == 400
