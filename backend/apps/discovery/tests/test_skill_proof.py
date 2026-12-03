"""Talent search ranked by skill proof, for recruiters and verified mentors (ADR-032)."""

from __future__ import annotations

import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from apps.discovery import service
from apps.learning.loader import load_library
from apps.learning.models import (
    Certificate,
    Challenge,
    ChallengeSubmission,
    Concept,
    ConceptProgress,
    LearningPath,
    ReviewStatus,
)
from apps.mentors.models import MentorProfile
from apps.recruiters.models import Company, RecruiterProfile
from apps.showcase.models import ShowcaseProject
from apps.students.models import StudentProfile
from apps.verification.models import VerificationRequest, VerificationStatus

User = get_user_model()
pytestmark = pytest.mark.django_db


def _student(email, *, skills=None, reputation=0):
    user = User.objects.create_user(
        email=email,
        password="verylongpwd123",
        role="student",
        full_name=email.split("@")[0].title(),
    )
    StudentProfile.objects.create(user=user, skills=skills or [], reputation_score=reputation)
    return user


def _teaching(model, skill="Python"):
    return next(item for item in model.objects.all() if skill in item.skills)


def _client(user):
    client = APIClient()
    client.force_authenticate(user=user)
    return client


@pytest.fixture
def recruiter(db):
    user = User.objects.create_user(
        email="r@example.com", password="verylongpwd123", role="recruiter"
    )
    RecruiterProfile.objects.create(
        user=user, company=Company.objects.create(name="Acme", domain="acme.com")
    )
    return user


@pytest.fixture
def people(db):
    """One student per kind of proof of Python, plus two who shouldn't match."""
    load_library()
    # Listed students get the highest reputation, so only proof can put the others first.
    verified = _student("verified@example.com")
    VerificationRequest.objects.create(
        user=verified, kind="skill", subject="python", status=VerificationStatus.APPROVED
    )
    project = _student("project@example.com")
    ChallengeSubmission.objects.create(
        user=project,
        challenge=_teaching(Challenge),
        url="https://github.com/example/tracker",
        status=ReviewStatus.APPROVED,
    )
    certified = _student("certificate@example.com")
    path = _teaching(LearningPath)
    Certificate.objects.create(
        user=certified, path=path, code="ABCDEFGH23", path_title=path.title, skills=path.skills
    )
    checked = _student("check@example.com")
    ConceptProgress.objects.create(
        user=checked, concept=_teaching(Concept), mastery=90, completed_at="2026-12-01T10:00:00Z"
    )
    shared = _student("showcase@example.com")
    ShowcaseProject.objects.create(owner=shared, title="Attendance bot", tags=["Python"])
    listed = _student("listed@example.com", skills=["PYTHON", "Excel"], reputation=900)
    _student("javascript@example.com", skills=["JavaScript"], reputation=950)
    _student("nothing@example.com", skills=["Excel"], reputation=990)
    return {
        "verified": verified,
        "project": project,
        "certificate": certified,
        "check": checked,
        "showcase": shared,
        "listed": listed,
    }


def _emails(results):
    return [profile.user.email.split("@")[0] for profile in results]


def test_stronger_proof_ranks_first(people):
    results = service.search_candidates(skills=["Python"])
    assert _emails(results) == ["verified", "project", "certificate", "check", "showcase", "listed"]


def test_proven_only_drops_listed_and_shared(people):
    results = service.search_candidates(skills=["python"], proven=True)
    assert _emails(results) == ["verified", "project", "certificate", "check"]


def test_every_skill_must_match(people):
    assert _emails(service.search_candidates(skills=["Python", "Excel"])) == ["listed"]
    assert _emails(service.search_candidates(skills=["Python, Excel"])) == ["listed"]


def test_whole_skill_names_only(people):
    _student("java@example.com", skills=["Java"])
    assert _emails(service.search_candidates(skills=["Java"])) == ["java"]


def test_clean_skills_splits_and_dedupes():
    assert service.clean_skills(["Python, SQL", "python", " ", "React.js", "react"]) == [
        "Python",
        "SQL",
        "React.js",
    ]
    assert len(service.clean_skills(["a, b, c, d, e, f, g"])) == service.MAX_SKILLS


def test_endpoint_explains_each_match(recruiter, people):
    data = _client(recruiter).get("/api/discovery/candidates/?skill=Python").data
    assert data["count"] == 6
    first = data["results"][0]
    assert first["match"] == [{"skill": "Python", "level": "verified", "title": ""}]
    levels = [row["match"][0]["level"] for row in data["results"]]
    assert levels == ["verified", "project", "certificate", "check", "showcase", "listed"]
    project = data["results"][1]
    assert project["match"][0]["title"] == _teaching(Challenge).title
    assert {"skill": "Python", "level": "project", "title": _teaching(Challenge).title} in project[
        "proof"
    ]


def test_proof_shown_without_a_skill_search(recruiter, people):
    rows = _client(recruiter).get("/api/discovery/candidates/").data["results"]
    by_name = {row["full_name"]: row for row in rows}
    assert by_name["Certificate"]["match"] == []
    assert by_name["Certificate"]["proof"][0]["level"] == "certificate"
    assert by_name["Nothing"]["proof"] == []


def test_candidate_detail_includes_proof(recruiter, people):
    user = people["check"]
    data = _client(recruiter).get(f"/api/discovery/candidates/{user.id}/").data
    assert data["proof"][0]["level"] == "check"
    assert data["match"] == []


def test_verified_mentors_can_search(people):
    mentor = User.objects.create_user(
        email="m@example.com", password="verylongpwd123", role="mentor"
    )
    profile = MentorProfile.objects.create(
        user=mentor, primary_domain="software_engineering", is_verified=True
    )
    assert (
        _client(mentor).get("/api/discovery/candidates/?skill=Python&proven=1").data["count"] == 4
    )

    profile.is_verified = False
    profile.save(update_fields=["is_verified"])
    assert _client(mentor).get("/api/discovery/candidates/").status_code == 403

    student = people["listed"]
    assert _client(student).get("/api/discovery/candidates/").status_code == 403
