"""Mentor project reviews, mentor-only courses and the careers panel (ADR-030)."""
from __future__ import annotations

import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from apps.gamification.models import XPProfile
from apps.learning import service
from apps.learning.content.careers import CAREERS
from apps.learning.loader import load_library
from apps.learning.models import ChallengeSubmission, LearningPath, ReviewStatus
from apps.notifications.models import Notification

User = get_user_model()
pytestmark = pytest.mark.django_db

PROJECT = "/api/learn/challenges/design-a-jobs-api/submit/"
QUEUE = "/api/learn/projects/reviews/"


@pytest.fixture
def library(db):
    return load_library()


def _user(email: str, role: str):
    return User.objects.create_user(email=email, password="verylongpwd123", role=role)


@pytest.fixture
def student(db):
    return _user("learner@example.com", "student")


def _mentor(email: str = "mentor@example.com", *, verified: bool = True):
    from apps.mentors.models import MentorProfile

    user = _user(email, "mentor")
    MentorProfile.objects.create(user=user, primary_domain="software_engineering", is_verified=verified)
    return user


def _client(user):
    client = APIClient()
    client.force_authenticate(user=user)
    return client


def _submit(student, url="https://github.com/learner/jobs-api"):
    resp = _client(student).post(PROJECT, {"url": url, "notes": "Please review"}, format="json")
    assert resp.status_code == 201
    return resp.json()


def test_a_new_project_waits_for_a_mentor(library, student):
    data = _submit(student)
    assert data["review"]["status"] == ReviewStatus.SUBMITTED
    path = _client(student).get("/api/learn/paths/backend-engineer/").json()
    challenge = path["modules"][0]["challenge"]
    assert challenge["submitted"] and challenge["review"]["status"] == "submitted"


def test_only_verified_mentors_see_the_queue(library, student):
    _submit(student)
    assert _client(student).get(QUEUE).status_code == 403
    assert _client(_mentor("new@example.com", verified=False)).get(QUEUE).status_code == 403
    queue = _client(_mentor()).get(QUEUE).json()
    assert len(queue) == 1
    item = queue[0]
    assert item["challenge"]["slug"] == "design-a-jobs-api"
    assert item["challenge"]["checklist"] and item["path"]["slug"] == "backend-engineer"
    assert item["url"] == "https://github.com/learner/jobs-api"


def test_approval_makes_skills_assessed_and_rewards_the_reviewer(library, student):
    _submit(student)
    mentor = _mentor()
    sub = ChallengeSubmission.objects.get(user=student)
    resp = _client(mentor).post(f"{QUEUE}{sub.id}/", {"verdict": "approve", "feedback": "Clean API."}, format="json")
    assert resp.status_code == 200 and resp.json()["status"] == "approved"

    evidence = service.skill_evidence(student)
    assert any(e.tier == "assessed" and "approved by a mentor" in e.source for e in evidence.values())
    assert XPProfile.objects.get(user_id=mentor.id).total_xp == service.XP_REVIEW
    note = Notification.objects.get(recipient=student, kind="learn.project_reviewed")
    assert "approved" in note.title and note.body == "Clean API."

    again = _client(_mentor("second@example.com")).post(f"{QUEUE}{sub.id}/", {"verdict": "approve"}, format="json")
    assert again.status_code == 400
    assert _client(mentor).get(QUEUE).json() == []


def test_changes_need_feedback_and_a_resubmission_returns_to_the_queue(library, student):
    _submit(student)
    mentor = _mentor()
    sub = ChallengeSubmission.objects.get(user=student)
    vague = _client(mentor).post(f"{QUEUE}{sub.id}/", {"verdict": "changes", "feedback": "No"}, format="json")
    assert vague.status_code == 400
    ok = _client(mentor).post(
        f"{QUEUE}{sub.id}/",
        {"verdict": "changes", "feedback": "Add tests for the job filters, please."},
        format="json",
    )
    assert ok.json()["status"] == "changes"
    assert not any("approved by a mentor" in e.source for e in service.skill_evidence(student).values())

    again = _submit(student, "https://github.com/learner/jobs-api-v2")
    assert again["review"]["status"] == "submitted"
    assert len(_client(mentor).get(QUEUE).json()) == 1


def test_moving_an_approved_project_needs_a_fresh_review(library, student):
    _submit(student)
    sub = ChallengeSubmission.objects.get(user=student)
    service.review_submission(_mentor(), sub.id, approve=True, feedback="")
    assert _submit(student)["review"]["status"] == "approved"  # same link: still approved
    assert _submit(student, "https://github.com/learner/other")["review"]["status"] == "submitted"


def test_mentors_never_review_their_own_projects(library):
    mentor = _mentor()
    _submit(mentor)
    assert _client(mentor).get(QUEUE).json() == []
    sub = ChallengeSubmission.objects.get(user=mentor)
    resp = _client(mentor).post(f"{QUEUE}{sub.id}/", {"verdict": "approve"}, format="json")
    assert resp.status_code == 400


def test_mentor_courses_are_for_mentors(library, student):
    slugs = [p["slug"] for p in _client(student).get("/api/learn/paths/").json()]
    assert "mentoring-skills" not in slugs and "git-github" in slugs
    assert _client(student).get("/api/learn/paths/mentoring-skills/").status_code == 404
    assert _client(student).get("/api/learn/concepts/reviewing-projects/").status_code == 404

    mentor = _mentor()
    paths = _client(mentor).get("/api/learn/paths/").json()
    assert paths[0]["slug"] == "mentoring-skills" and paths[0]["audience"] == "mentor"
    recs = service.recommend_paths(mentor)
    assert recs[0].path.slug == "mentoring-skills"
    assert recs[0].reasons[0]["code"] == "mentor"


def test_every_path_has_careers_labs_and_art(library, student):
    assert set(CAREERS) == set(LearningPath.objects.values_list("slug", flat=True))
    data = _client(student).get("/api/learn/paths/cybersecurity/").json()
    assert data["art"] == "security"
    careers = data["careers"]
    assert careers["fresher_roles"] and careers["experienced_roles"] and careers["skills_required"]
    salary = careers["salary"]
    assert salary["checked"] and salary["sources"] and salary["trend"] in {"rising", "steady", "mixed"}
    assert all(b["low"] > 0 and (b["high"] is None or b["high"] >= b["low"]) for b in salary["bands"])
    assert data["labs"] and all(lab["url"] and lab["kind"] for lab in data["labs"])


def test_salary_bands_are_sourced_and_sane():
    for slug, spec in CAREERS.items():
        salary = spec["salary"]
        assert spec["art"], slug
        assert spec["labs"], slug
        if salary is None:
            continue
        assert salary["sources"], slug
        assert all(s["url"].startswith("https://") for s in salary["sources"]), slug
        for b in salary["bands"]:
            assert all(ch.isdigit() or ch in "–+" for ch in b["years"]), (slug, b["years"])
            assert b["low"] < 100, slug  # lakh a year
