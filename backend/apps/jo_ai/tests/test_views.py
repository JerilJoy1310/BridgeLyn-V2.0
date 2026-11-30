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


def _make_roadmap(student, role):
    return CareerRoadmap.objects.create(
        student=student,
        target_role=role,
        payload={"target_role": role, "summary": "", "milestones": [], "closing_advice": ""},
        model_used="mock",
        mocked=True,
    )


def test_latest_roadmap_returns_newest_for_owner_only(auth_client):
    student = StudentUserFactory()
    other = StudentUserFactory()
    _make_roadmap(student, "Data Analyst")
    newest = _make_roadmap(student, "Backend Engineer")
    _make_roadmap(other, "Designer")

    res = auth_client(student).get(reverse("jo_ai:roadmap-latest"))

    assert res.status_code == 200
    assert res.data["id"] == str(newest.id)
    assert res.data["target_role"] == "Backend Engineer"


def test_latest_roadmap_404_when_none(auth_client):
    res = auth_client(StudentUserFactory()).get(reverse("jo_ai:roadmap-latest"))
    assert res.status_code == 404


def test_roadmap_list_is_scoped_and_ordered(auth_client):
    student = StudentUserFactory()
    _make_roadmap(student, "First")
    _make_roadmap(student, "Second")
    _make_roadmap(StudentUserFactory(), "Someone else")

    res = auth_client(student).get(reverse("jo_ai:roadmaps"))

    assert res.status_code == 200
    roles = [r["target_role"] for r in res.data["results"]]
    assert roles == ["Second", "First"]


def test_roadmap_reads_are_students_only(auth_client):
    client = auth_client(RecruiterUserFactory())
    assert client.get(reverse("jo_ai:roadmap-latest")).status_code == 403
    assert client.get(reverse("jo_ai:roadmaps")).status_code == 403
