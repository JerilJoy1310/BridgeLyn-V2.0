"""Learn (ADR-029): library loading, checks, spaced review, readiness, Ask Jo."""
from __future__ import annotations

from datetime import timedelta

import pytest
from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework.test import APIClient

from apps.gamification.models import XPProfile
from apps.learning import service
from apps.learning.content import PATHS
from apps.learning.loader import load_library
from apps.learning.models import (
    Concept,
    ConceptProgress,
    Enrollment,
    LearningPath,
    ReviewCard,
    StudyDay,
)

User = get_user_model()
pytestmark = pytest.mark.django_db


@pytest.fixture
def library(db):
    return load_library()


@pytest.fixture
def student(db):
    return User.objects.create_user(email="learner@example.com", password="verylongpwd123", role="student")


def _client(user):
    client = APIClient()
    client.force_authenticate(user=user)
    return client


def _profile(user, **fields):
    from apps.students.models import StudentProfile

    profile, _ = StudentProfile.objects.get_or_create(user=user)
    for key, value in fields.items():
        setattr(profile, key, value)
    profile.save()
    return profile


def _right_answers(concept: Concept) -> list[int]:
    return [q.answer for q in concept.questions.order_by("order")]


def _expected_counts() -> dict[str, int]:
    modules = [m for p in PATHS for m in p["modules"]]
    concepts = [c for m in modules for c in m["concepts"]]
    return {
        "paths": len(PATHS),
        "modules": len(modules),
        "concepts": len(concepts),
        "questions": sum(len(c["questions"]) for c in concepts),
        "challenges": sum(1 for m in modules if m.get("challenge")),
    }


def test_library_loads_every_path_and_reload_is_idempotent(library):
    assert library == _expected_counts()
    assert library["paths"] == 24 and library["concepts"] == 24 * 9
    load_library()
    assert Concept.objects.count() == library["concepts"]
    for concept in Concept.objects.all():
        assert [q.level for q in concept.questions.order_by("order")] == ["recall", "understand", "apply"]


def test_paths_missing_from_code_are_unpublished_not_deleted(library):
    load_library(paths=[PATHS[0]])
    assert LearningPath.objects.filter(is_published=True).count() == 1
    assert LearningPath.objects.count() == len(PATHS)
    load_library()
    assert LearningPath.objects.filter(is_published=True).count() == len(PATHS)


def test_home_for_a_new_student(library, student):
    data = _client(student).get("/api/learn/home/").json()
    assert len(data["recommended"]) == 3
    assert data["stats"]["streak_days"] == 0
    assert data["next_up"] == []
    assert data["readiness"]["skills"] == []


def test_recommendations_follow_the_target_role(library, student):
    _profile(student, target_roles=["Backend Engineer"])
    recs = service.recommend_paths(student)
    assert recs[0].path.slug == "backend-engineer"
    assert any(r["code"] == "goal" and "Matches your goal" in r["text"] for r in recs[0].reasons)


def test_concept_detail_never_sends_answers(library, student):
    data = _client(student).get("/api/learn/concepts/http-basics/").json()
    assert data["position"] == {"index": 1, "total": 9}
    assert data["previous"] is None and data["next"]["slug"] == "rest-api-design"
    assert all("answer" not in q for q in data["questions"])


def test_passing_a_check_completes_once_and_awards_xp_once(library, student):
    concept = Concept.objects.get(slug="http-basics")
    client = _client(student)
    first = client.post("/api/learn/concepts/http-basics/check/", {"answers": _right_answers(concept)}, format="json").json()
    assert first["passed"] and first["completed"] and first["xp_awarded"] == service.XP_CONCEPT
    assert first["mastery"] == 100
    again = client.post("/api/learn/concepts/http-basics/check/", {"answers": _right_answers(concept)}, format="json").json()
    assert again["xp_awarded"] == 0
    assert XPProfile.objects.get(user_id=student.id).total_xp == service.XP_CONCEPT
    assert Enrollment.objects.filter(user=student, path__slug="backend-engineer").exists()
    assert ReviewCard.objects.filter(user=student).count() == 3
    assert StudyDay.objects.get(user=student).minutes > 0


def test_failing_a_check_schedules_reviews_soon(library, student):
    concept = Concept.objects.get(slug="http-basics")
    wrong = [(a + 1) % 4 for a in _right_answers(concept)]
    result = service.submit_quiz(student, concept, wrong)
    assert not result["passed"] and result["mastery"] == 0 and result["xp_awarded"] == 0
    soon = timezone.now() + timedelta(minutes=11)
    assert all(card.due_at < soon for card in ReviewCard.objects.filter(user=student))


def test_a_check_needs_every_answer(library, student):
    resp = _client(student).post("/api/learn/concepts/http-basics/check/", {"answers": [1]}, format="json")
    assert resp.status_code == 400


def test_review_answers_follow_sm2(library, student):
    concept = Concept.objects.get(slug="http-basics")
    service.submit_quiz(student, concept, _right_answers(concept))
    card = ReviewCard.objects.filter(user=student).first()
    assert card.interval_days == 1
    ReviewCard.objects.filter(pk=card.pk).update(due_at=timezone.now() - timedelta(minutes=1))
    client = _client(student)
    queue = client.get("/api/learn/reviews/").json()
    assert [item["id"] for item in queue] == [str(card.id)]
    result = client.post(f"/api/learn/reviews/{card.id}/", {"choice": card.question.answer}, format="json").json()
    assert result["correct"] and result["interval_days"] == 6


def test_sm2_intervals_and_lapses():
    card = ReviewCard(ease=2.5, due_at=timezone.now())
    intervals = []
    for _ in range(3):
        service.schedule(card, 4)
        intervals.append(card.interval_days)
    assert intervals == [1, 6, 15]
    service.schedule(card, 1)
    assert (card.repetitions, card.interval_days, card.lapses) == (0, 0, 1)
    assert card.ease >= 1.3


def test_unknown_review_card(library, student):
    import uuid

    resp = _client(student).post(f"/api/learn/reviews/{uuid.uuid4()}/", {"choice": 0}, format="json")
    assert resp.status_code == 400


def test_readiness_weighs_each_skill_by_its_strongest_evidence(library, student):
    from apps.showcase.models import ShowcaseProject
    from apps.verification.models import VerificationRequest

    _profile(student, target_roles=["Backend Engineer"], skills=["Git", "Docker"])
    ShowcaseProject.objects.create(owner=student, title="Jobs API", tags=["Docker"])
    VerificationRequest.objects.create(user=student, kind="skill", subject="SQL", status="approved")
    concept = Concept.objects.get(slug="http-basics")
    service.submit_quiz(student, concept, _right_answers(concept))

    data = _client(student).get("/api/learn/readiness/").json()
    tiers = {s["skill"]: s["tier"] for s in data["skills"]}
    assert tiers["Git"] == "self"
    assert tiers["Docker"] == "document"
    assert tiers["HTTP"] == "assessed"
    assert tiers["SQL"] == "verified"
    assert tiers["Testing"] == "missing"
    weights = [s["weight"] for s in data["skills"]]
    assert data["readiness"] == round(sum(weights) / len(weights))
    assert data["next_concepts"]


def test_finishing_a_path_awards_the_path_bonus(library, student):
    path = LearningPath.objects.get(slug="research-foundations")
    for concept in service.ordered_concepts(path):
        service.submit_quiz(student, concept, _right_answers(concept))
    enrollment = Enrollment.objects.get(user=student, path=path)
    assert enrollment.completed_at is not None
    assert XPProfile.objects.get(user_id=student.id).total_xp == 9 * service.XP_CONCEPT + service.XP_PATH
    assert service.next_up(student) == []


def test_enrol_and_next_up(library, student):
    client = _client(student)
    detail = client.post("/api/learn/paths/data-analyst/enroll/").json()
    assert detail["enrolled"] and len(detail["modules"]) == 3
    assert detail["modules"][0]["challenge"]["slug"] == "summarise-a-dataset"
    home = client.get("/api/learn/home/").json()
    assert home["next_up"][0]["concept"]["slug"] == "descriptive-statistics"
    assert all(r["slug"] != "data-analyst" for r in home["recommended"])
    catalogue = client.get("/api/learn/paths/").json()
    assert next(p for p in catalogue if p["slug"] == "data-analyst")["progress"]["total"] == 9


def test_challenge_submission_awards_xp_once(library, student):
    client = _client(student)
    body = {"url": "https://github.com/learner/jobs-api", "notes": "First go"}
    first = client.post("/api/learn/challenges/design-a-jobs-api/submit/", body, format="json")
    assert first.status_code == 201 and first.json()["xp_awarded"] == service.XP_CHALLENGE
    again = client.post("/api/learn/challenges/design-a-jobs-api/submit/", body, format="json").json()
    assert again["xp_awarded"] == 0
    bad = client.post("/api/learn/challenges/design-a-jobs-api/submit/", {"url": "not a url"}, format="json")
    assert bad.status_code == 400


def test_ask_jo_answers_from_the_lesson_with_sources(library, student):
    resp = _client(student).post(
        "/api/learn/concepts/http-basics/ask/", {"question": "What does a 404 status code mean?"}, format="json"
    )
    data = resp.json()
    assert resp.status_code == 200 and data["sources"]
    assert data["answer"]


def test_ask_jo_says_when_the_lesson_does_not_cover_it(library, student):
    concept = Concept.objects.get(slug="http-basics")
    data = service.ask_about_concept(student, concept, "zzz qqq")
    assert data["sources"][0]["label"] == "Lesson"


def test_streak_counts_consecutive_days(library, student):
    today = timezone.localdate()
    StudyDay.objects.create(user=student, day=today, minutes=10)
    StudyDay.objects.create(user=student, day=today - timedelta(days=1), minutes=5)
    StudyDay.objects.create(user=student, day=today - timedelta(days=3), minutes=5)
    stats = service.stats(student)
    assert stats["streak_days"] == 2
    assert stats["minutes_this_week"] == 20
    assert len(stats["week"]) == 7


def test_learn_needs_sign_in(library):
    assert APIClient().get("/api/learn/home/").status_code == 401


def test_mastery_blends_new_attempts(library, student):
    concept = Concept.objects.get(slug="git-workflow")
    service.submit_quiz(student, concept, _right_answers(concept))
    wrong = [(a + 1) % 4 for a in _right_answers(concept)]
    service.submit_quiz(student, concept, wrong)
    progress = ConceptProgress.objects.get(user=student, concept=concept)
    assert progress.mastery == 40 and progress.completed_at is not None


def test_recommendation_reasons_carry_a_code_for_translation(library, student):
    _profile(student, target_roles=["Backend Engineer"])
    home = _client(student).get("/api/learn/home/").json()
    reason = home["recommended"][0]["reasons"][0]
    assert set(reason) == {"code", "text", "value"}
    assert reason["code"] == "goal" and reason["value"] == "Backend Engineer"


def test_ask_jo_in_another_script_uses_the_whole_lesson(library, student):
    concept = Concept.objects.get(slug="http-basics")
    data = service.ask_about_concept(student, concept, "404 का मतलब क्या है?".replace("404 ", ""))
    assert len(data["sources"]) == len(service._snippets(concept))
    assert data["answer"].endswith("[1]")


def test_lesson_translation_without_ai_stays_english(library, student):
    student.language = "hi"
    student.save()
    client = _client(student)
    data = client.get("/api/learn/concepts/http-basics/translate/").json()
    concept = Concept.objects.get(slug="http-basics")
    assert data["language"] == "hi" and data["translated"] is False
    assert data["title"] == concept.title
    assert all("explanation" not in q for q in data["questions"])
    assert client.get("/api/learn/concepts/http-basics/translate/?lang=xx").status_code == 400
    detail = client.get("/api/learn/concepts/http-basics/").json()
    assert detail["jo_live"] is False


def test_lesson_translation_is_cached_and_explanations_come_with_results(library, student, monkeypatch):
    from django.core.cache import cache

    from core.ai import LLMResponse

    cache.clear()
    student.language = "ta"
    student.save()
    concept = Concept.objects.get(slug="http-basics")
    calls = []

    def fake(*, schema, mock_factory, **kwargs):
        calls.append(1)
        lesson = mock_factory().model_dump()
        lesson["title"] = "HTTP அடிப்படைகள்"
        for q in lesson["questions"]:
            q["explanation"] = "விளக்கம்"
        return schema.model_validate(lesson), LLMResponse(raw_text="{}", model_used="test", mocked=False)

    monkeypatch.setattr("core.ai.complete_structured", fake)
    first = service.translate_lesson(concept, "ta")
    second = service.translate_lesson(concept, "ta")
    assert first["translated"] and first["title"] == "HTTP அடிப்படைகள்"
    assert second == first and len(calls) == 1

    results = service.submit_quiz(student, concept, _right_answers(concept))["results"]
    assert {r["explanation"] for r in results} == {"விளக்கம்"}
    card = ReviewCard.objects.filter(user=student).first()
    assert service.answer_review(student, card.id, 0)["explanation"] == "விளக்கம்"
    cache.clear()


def test_a_translation_with_the_wrong_shape_is_not_used(library, student, monkeypatch):
    from django.core.cache import cache

    from core.ai import LLMResponse

    cache.clear()
    concept = Concept.objects.get(slug="http-basics")

    def fake(*, schema, mock_factory, **kwargs):
        lesson = mock_factory().model_dump()
        lesson["key_points"] = lesson["key_points"][:1]
        return schema.model_validate(lesson), LLMResponse(raw_text="{}", model_used="test", mocked=False)

    monkeypatch.setattr("core.ai.complete_structured", fake)
    data = service.translate_lesson(concept, "hi")
    assert data["translated"] is False and data["key_points"] == list(concept.key_points)
    assert service.cached_translation(concept, "hi") is None
