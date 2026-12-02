"""Practice lab and certificates (ADR-031)."""
from __future__ import annotations

import json
import math

import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from apps.gamification.models import XPProfile
from apps.learning import service
from apps.learning.content.lab import EXERCISES, expected_result
from apps.learning.loader import load_library
from apps.learning.models import Certificate, LearningPath
from apps.notifications.models import Notification

User = get_user_model()
pytestmark = pytest.mark.django_db


@pytest.fixture
def library(db):
    return load_library()


@pytest.fixture
def student(db):
    return User.objects.create_user(
        email="lab@example.com", password="verylongpwd123", role="student", full_name="Meera Joseph"
    )


def _client(user=None):
    client = APIClient()
    if user is not None:
        client.force_authenticate(user=user)
    return client


def _same(got, want) -> bool:
    if isinstance(want, bool) or isinstance(got, bool):
        return isinstance(got, bool) and isinstance(want, bool) and got == want
    if isinstance(want, (int, float)) and isinstance(got, (int, float)):
        return math.isclose(got, want, rel_tol=1e-9, abs_tol=1e-6)
    if isinstance(want, list):
        return isinstance(got, (list, tuple)) and len(got) == len(want) and all(map(_same, got, want))
    if isinstance(want, dict):
        return isinstance(got, dict) and got.keys() == want.keys() and all(_same(got[k], want[k]) for k in want)
    return got == want


def _pass_path(user, slug: str) -> LearningPath:
    path = LearningPath.objects.get(slug=slug)
    for concept in service.ordered_concepts(path):
        service.submit_quiz(user, concept, [q.answer for q in concept.questions.order_by("order")])
    return path


# ----- Lab -------------------------------------------------------------------------


def test_lab_lists_exercises_without_python_solutions(library, student):
    data = _client(student).get("/api/learn/lab/").json()
    assert "CREATE TABLE students" in data["seed"]
    assert len(data["exercises"]) == len(EXERCISES) >= 12
    assert data["completed"] == []
    for item in data["exercises"]:
        assert "solution" not in item
        assert item["concept"] and item["concept"]["title"], item["slug"]
        if item["kind"] == "python":
            assert item["function"] in item["starter"] and item["cases"]
        else:
            assert item["expected"]["rows"], item["slug"]


def test_python_reference_solutions_pass_their_own_cases():
    for exercise in (e for e in EXERCISES if e["kind"] == "python"):
        namespace: dict = {}
        exec(compile(exercise["solution"], exercise["slug"], "exec"), namespace)  # noqa: S102 - our own reference code
        function = namespace[exercise["function"]]
        for case in exercise["cases"]:
            args = json.loads(json.dumps(case["args"]))  # what the browser sends
            assert _same(function(*args), case["expect"]), (exercise["slug"], case)


def test_sql_expected_results_match_the_seed():
    by_slug = {e["slug"]: e for e in EXERCISES}
    toppers = expected_result(by_slug["sql-cse-toppers"]["solution"])
    assert toppers["rows"] == [["Aarav Nair", 9.12], ["Diya Menon", 8.74], ["Fathima Rahman", 8.31]]
    not_applied = expected_result(by_slug["sql-not-applied"]["solution"])
    assert {row[0] for row in not_applied["rows"]} == {"Nikhil Varghese", "Joel Thomas", "Rahul Gupta"}
    sectors = expected_result(by_slug["sql-sector-packages"]["solution"])["rows"]
    assert sectors[0] == ["Fintech", 12.0]
    averages = [row[1] for row in sectors]
    assert len(set(averages)) == len(averages)  # no ties, so "highest first" has one right order


def test_solving_an_exercise_awards_xp_once(library, student):
    client = _client(student)
    first = client.post("/api/learn/lab/py-grade/complete/").json()
    again = client.post("/api/learn/lab/py-grade/complete/").json()
    assert first == {"completed": True, "xp_awarded": service.XP_LAB}
    assert again["xp_awarded"] == 0
    assert XPProfile.objects.get(user=student).total_xp == service.XP_LAB
    assert client.get("/api/learn/lab/").json()["completed"] == ["py-grade"]


def test_unknown_exercise_and_signed_out_access(library, student):
    assert _client(student).post("/api/learn/lab/not-real/complete/").status_code == 404
    assert _client().get("/api/learn/lab/").status_code == 401


# ----- Certificates ------------------------------------------------------------------


def test_no_certificate_until_every_lesson_is_passed(library, student):
    path = LearningPath.objects.get(slug="git-github")
    first = service.ordered_concepts(path).first()
    service.submit_quiz(student, first, [q.answer for q in first.questions.order_by("order")])
    detail = _client(student).get("/api/learn/paths/git-github/").json()
    assert detail["certificate"] is None
    assert not Certificate.objects.exists()


def test_passing_a_path_issues_a_verifiable_certificate(library, student):
    _pass_path(student, "git-github")
    certificate = Certificate.objects.get(user=student)
    assert len(certificate.code) == 10 and certificate.holder_name == "Meera Joseph"
    assert Notification.objects.filter(recipient=student, kind="learn.certificate_issued").count() == 1

    detail = _client(student).get("/api/learn/paths/git-github/").json()
    assert detail["certificate"]["code"] == certificate.code
    home = _client(student).get("/api/learn/home/").json()
    assert [c["code"] for c in home["certificates"]] == [certificate.code]

    public = _client().get(f"/api/learn/certificates/{certificate.code.lower()}/")
    assert public.status_code == 200
    body = public.json()
    assert body["holder_name"] == "Meera Joseph"
    assert body["path"]["title"] == "Git & GitHub"
    assert body["projects"] == {"approved": 0, "total": 3}
    assert "Git" in body["skills"]
    assert student.email not in json.dumps(body)


def test_certificate_picks_up_a_name_added_later(library, student):
    student.full_name = ""
    student.save(update_fields=["full_name"])
    _pass_path(student, "git-github")
    certificate = Certificate.objects.get(user=student)
    assert certificate.holder_name == ""
    assert _client(student).get("/api/learn/paths/git-github/").json()["certificate"]["has_name"] is False

    student.full_name = "Meera Joseph"
    student.save(update_fields=["full_name"])
    assert _client(student).get("/api/learn/paths/git-github/").json()["certificate"]["has_name"] is True
    certificate.refresh_from_db()
    assert certificate.holder_name == "Meera Joseph"


def test_unknown_certificate_is_404(library):
    assert _client().get("/api/learn/certificates/NOTACODE00/").status_code == 404
