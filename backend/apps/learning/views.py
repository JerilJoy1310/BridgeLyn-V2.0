"""Learn API (ADR-029). Every endpoint is for signed-in people; answers to
questions are never sent until a check is submitted."""
from __future__ import annotations

from django.shortcuts import get_object_or_404
from rest_framework import serializers, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.languages import LANGUAGE_CHOICES
from core.ai import LLMError, is_mock_mode

from . import service
from .content.videos import VIDEOS, videos_for
from .models import (
    Audience,
    Certificate,
    Challenge,
    ChallengeSubmission,
    Concept,
    Enrollment,
    LearningPath,
)


# ----- Payload builders ---------------------------------------------------------


def path_card(path: LearningPath, progress: dict | None = None, *, enrolled: bool = False) -> dict:
    return {
        "slug": path.slug,
        "title": path.title,
        "summary": path.summary,
        "track": path.track,
        "level": path.level,
        "audience": path.audience,
        "art": path.art,
        "skills": path.skills,
        "hours": path.hours,
        "videos": len(VIDEOS.get(path.slug, [])),
        "enrolled": enrolled,
        "progress": {k: v for k, v in (progress or {}).items() if k != "by_concept"} or None,
    }


def concept_card(concept: Concept) -> dict:
    return {
        "slug": concept.slug,
        "title": concept.title,
        "minutes": concept.minutes,
        "skills": concept.skills,
        "path": concept.module.path.slug,
        "path_title": concept.module.path.title,
    }


def _review_payload(sub: ChallengeSubmission | None) -> dict | None:
    if sub is None:
        return None
    return {
        "status": sub.status,
        "feedback": sub.feedback,
        "reviewed_at": sub.reviewed_at,
        "url": sub.url,
    }


def path_detail(user, path: LearningPath) -> dict:
    summary = service.path_progress(user, path)
    by_concept = summary["by_concept"]
    submissions = {
        sub.challenge_id: sub
        for sub in ChallengeSubmission.objects.filter(user=user, challenge__module__path=path)
    }
    modules = []
    for module in path.modules.prefetch_related("concepts").select_related("challenge"):
        concepts = []
        for concept in module.concepts.all():
            progress = by_concept.get(concept.id)
            concepts.append(
                {
                    "slug": concept.slug,
                    "title": concept.title,
                    "minutes": concept.minutes,
                    "skills": concept.skills,
                    "mastery": progress.mastery if progress else 0,
                    "status": (
                        "completed"
                        if progress and progress.completed_at
                        else "started" if progress else "new"
                    ),
                }
            )
        challenge = getattr(module, "challenge", None)
        modules.append(
            {
                "order": module.order,
                "title": module.title,
                "summary": module.summary,
                "concepts": concepts,
                "challenge": (
                    {
                        "slug": challenge.slug,
                        "title": challenge.title,
                        "brief": challenge.brief,
                        "checklist": challenge.checklist,
                        "minutes": challenge.minutes,
                        "skills": challenge.skills,
                        "submitted": challenge.id in submissions,
                        "review": _review_payload(submissions.get(challenge.id)),
                    }
                    if challenge
                    else None
                ),
            }
        )
    enrolled = Enrollment.objects.filter(user=user, path=path).exists()
    certificate = service.issue_certificate(user, path) if enrolled else None
    return {
        **path_card(path, summary, enrolled=enrolled),
        "modules": modules,
        "careers": path.careers or None,
        "labs": path.labs,
        # Free lectures from open courses, played from YouTube (ADR-032).
        "video_lessons": videos_for(path.slug),
        "certificate": _certificate_card(certificate) if certificate else None,
    }


def _certificate_card(certificate: Certificate) -> dict:
    return {
        "code": certificate.code,
        "path": {"slug": certificate.path.slug, "title": certificate.path_title},
        "issued_at": certificate.issued_at,
        "has_name": bool(certificate.holder_name),
    }


def _paths(user):
    """Published paths this person may open: mentor courses are for mentors."""
    paths = LearningPath.objects.filter(is_published=True)
    return paths if service.sees_mentor_paths(user) else paths.filter(audience=Audience.STUDENT)


def _concepts(user):
    return Concept.objects.filter(module__path__in=_paths(user))


def _challenges(user):
    return Challenge.objects.filter(module__path__in=_paths(user))


# ----- Input serializers -----------------------------------------------------------


class CheckSerializer(serializers.Serializer):
    answers = serializers.ListField(child=serializers.IntegerField(min_value=0, max_value=9), max_length=10)


class AskSerializer(serializers.Serializer):
    question = serializers.CharField(max_length=500, trim_whitespace=True)


class ChallengeSubmitSerializer(serializers.Serializer):
    url = serializers.URLField(max_length=500)
    notes = serializers.CharField(max_length=2000, required=False, allow_blank=True, default="")


class ReviewAnswerSerializer(serializers.Serializer):
    choice = serializers.IntegerField(min_value=0, max_value=9)


# ----- Views --------------------------------------------------------------------------


class _LearnView(APIView):
    permission_classes = (IsAuthenticated,)

    def handle_exception(self, exc):
        if isinstance(exc, service.LearningError):
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        if isinstance(exc, LLMError):
            return Response(
                {"detail": "Jo is temporarily unavailable. Please try again."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        return super().handle_exception(exc)


def _readiness_payload(data: dict) -> dict:
    return {**data, "next_concepts": [concept_card(c) for c in data["next_concepts"]]}


class LearnHomeView(_LearnView):
    """GET /api/learn/home/ — everything the Learn home needs in one call."""

    def get(self, request):
        user = request.user
        enrolled = []
        for enrollment in Enrollment.objects.filter(user=user).select_related("path"):
            if enrollment.path.is_published:
                progress = service.path_progress(user, enrollment.path)
                enrolled.append(path_card(enrollment.path, progress, enrolled=True))
        return Response(
            {
                "stats": service.stats(user),
                "next_up": [
                    {
                        "concept": concept_card(item["concept"]),
                        "completed": item["completed"],
                        "total": item["total"],
                    }
                    for item in service.next_up(user)
                ],
                "recommended": [
                    {**path_card(rec.path), "reasons": rec.reasons}
                    for rec in service.recommend_paths(user)
                ],
                "enrolled": enrolled,
                "readiness": _readiness_payload(service.readiness(user)),
                "certificates": [
                    _certificate_card(c)
                    for c in Certificate.objects.filter(user=user).select_related("path")
                ],
            }
        )


class PathListView(_LearnView):
    """GET /api/learn/paths/ — the catalogue, with progress where enrolled."""

    def get(self, request):
        enrolled = set(Enrollment.objects.filter(user=request.user).values_list("path_id", flat=True))
        cards = []
        for path in service.visible_paths(request.user):
            progress = service.path_progress(request.user, path) if path.id in enrolled else None
            cards.append(path_card(path, progress, enrolled=path.id in enrolled))
        return Response(cards)


class PathDetailView(_LearnView):
    """GET /api/learn/paths/<slug>/"""

    def get(self, request, slug):
        path = get_object_or_404(_paths(request.user), slug=slug)
        return Response(path_detail(request.user, path))


class EnrollView(_LearnView):
    """POST /api/learn/paths/<slug>/enroll/"""

    def post(self, request, slug):
        path = get_object_or_404(_paths(request.user), slug=slug)
        service.enroll(request.user, path)
        return Response(path_detail(request.user, path), status=status.HTTP_201_CREATED)


class ConceptDetailView(_LearnView):
    """GET /api/learn/concepts/<slug>/ — the lesson, its check (without answers) and neighbours."""

    def get(self, request, slug):
        concept = get_object_or_404(_concepts(request.user).select_related("module__path"), slug=slug)
        path = concept.module.path
        ordered = list(service.ordered_concepts(path).values_list("slug", "title"))
        index = [s for s, _ in ordered].index(concept.slug)
        progress = concept.progress.filter(user=request.user).first()
        challenge = Challenge.objects.filter(module=concept.module).first()
        return Response(
            {
                "slug": concept.slug,
                "title": concept.title,
                "summary": concept.summary,
                "key_points": concept.key_points,
                "resources": concept.resources,
                "skills": concept.skills,
                "minutes": concept.minutes,
                "path": {"slug": path.slug, "title": path.title},
                "module": {"order": concept.module.order, "title": concept.module.title},
                "position": {"index": index + 1, "total": len(ordered)},
                "previous": dict(zip(("slug", "title"), ordered[index - 1])) if index > 0 else None,
                "next": dict(zip(("slug", "title"), ordered[index + 1])) if index + 1 < len(ordered) else None,
                "questions": [
                    {"id": str(q.id), "level": q.level, "prompt": q.prompt, "options": q.options}
                    for q in concept.questions.order_by("order")
                ],
                "progress": {
                    "mastery": progress.mastery if progress else 0,
                    "attempts": progress.attempts if progress else 0,
                    "completed": bool(progress and progress.completed_at),
                },
                "challenge": {"slug": challenge.slug, "title": challenge.title} if challenge else None,
                # Whether Jo has a real model behind it: lesson translation and
                # answers in the learner's language need one.
                "jo_live": not is_mock_mode(),
            }
        )


class ConceptCheckView(_LearnView):
    """POST /api/learn/concepts/<slug>/check/ {answers: [int, …]}"""

    def post(self, request, slug):
        concept = get_object_or_404(_concepts(request.user), slug=slug)
        data = CheckSerializer(data=request.data)
        data.is_valid(raise_exception=True)
        return Response(service.submit_quiz(request.user, concept, data.validated_data["answers"]))


class ConceptAskView(_LearnView):
    """POST /api/learn/concepts/<slug>/ask/ {question} — Jo, grounded in this lesson."""

    def post(self, request, slug):
        concept = get_object_or_404(_concepts(request.user), slug=slug)
        data = AskSerializer(data=request.data)
        data.is_valid(raise_exception=True)
        return Response(service.ask_about_concept(request.user, concept, data.validated_data["question"]))


class ConceptTranslateView(_LearnView):
    """GET /api/learn/concepts/<slug>/translate/?lang=hi — the lesson in a language (default: yours)."""

    def get(self, request, slug):
        concept = get_object_or_404(_concepts(request.user), slug=slug)
        language = request.query_params.get("lang") or request.user.language
        if language not in dict(LANGUAGE_CHOICES):
            return Response({"detail": "Unknown language."}, status=status.HTTP_400_BAD_REQUEST)
        return Response(service.translate_lesson(concept, language))


class ChallengeSubmitView(_LearnView):
    """POST /api/learn/challenges/<slug>/submit/ {url, notes}"""

    def post(self, request, slug):
        challenge = get_object_or_404(_challenges(request.user), slug=slug)
        data = ChallengeSubmitSerializer(data=request.data)
        data.is_valid(raise_exception=True)
        submission, xp = service.submit_challenge(request.user, challenge, **data.validated_data)
        return Response(
            {
                "url": submission.url,
                "notes": submission.notes,
                "xp_awarded": xp,
                "review": _review_payload(submission),
            },
            status=status.HTTP_201_CREATED,
        )


class ReviewQueueView(_LearnView):
    """GET /api/learn/reviews/ — questions due for spaced review (no answers)."""

    def get(self, request):
        return Response(
            [
                {
                    "id": str(card.id),
                    "prompt": card.question.prompt,
                    "options": card.question.options,
                    "level": card.question.level,
                    "concept": {"slug": card.question.concept.slug, "title": card.question.concept.title},
                    "repetitions": card.repetitions,
                }
                for card in service.due_reviews(request.user)
            ]
        )


class ReviewAnswerView(_LearnView):
    """POST /api/learn/reviews/<id>/ {choice}"""

    def post(self, request, card_id):
        data = ReviewAnswerSerializer(data=request.data)
        data.is_valid(raise_exception=True)
        return Response(service.answer_review(request.user, card_id, data.validated_data["choice"]))


class ReviewDecisionSerializer(serializers.Serializer):
    verdict = serializers.ChoiceField(choices=("approve", "changes"))
    feedback = serializers.CharField(max_length=2000, required=False, allow_blank=True, default="")


class ProjectReviewQueueView(_LearnView):
    """GET /api/learn/projects/reviews/ — students' projects waiting for a mentor."""

    def get(self, request):
        if not service.can_review(request.user):
            return Response({"detail": "Only verified mentors review projects."}, status=status.HTTP_403_FORBIDDEN)
        return Response(
            [
                {
                    "id": str(sub.id),
                    "student": sub.user.get_full_name() or "A student",
                    "submitted_at": sub.updated_at,
                    "url": sub.url,
                    "notes": sub.notes,
                    "challenge": {
                        "slug": sub.challenge.slug,
                        "title": sub.challenge.title,
                        "brief": sub.challenge.brief,
                        "checklist": sub.challenge.checklist,
                        "skills": sub.challenge.skills,
                    },
                    "path": {"slug": sub.challenge.module.path.slug, "title": sub.challenge.module.path.title},
                }
                for sub in service.review_queue(request.user)
            ]
        )


class ProjectReviewView(_LearnView):
    """POST /api/learn/projects/reviews/<id>/ {verdict: approve|changes, feedback}"""

    def post(self, request, submission_id):
        if not service.can_review(request.user):
            return Response({"detail": "Only verified mentors review projects."}, status=status.HTTP_403_FORBIDDEN)
        data = ReviewDecisionSerializer(data=request.data)
        data.is_valid(raise_exception=True)
        sub = service.review_submission(
            request.user,
            submission_id,
            approve=data.validated_data["verdict"] == "approve",
            feedback=data.validated_data["feedback"],
        )
        return Response({"id": str(sub.id), **_review_payload(sub)})


class ReadinessView(_LearnView):
    """GET /api/learn/readiness/?role=Backend%20Engineer"""

    def get(self, request):
        role = (request.query_params.get("role") or "").strip()[:80] or None
        return Response(_readiness_payload(service.readiness(request.user, role)))


# ----- Practice lab and certificates (ADR-031) ---------------------------------------------


class LabView(_LearnView):
    """GET /api/learn/lab/ — Python and SQL exercises that run in the browser."""

    def get(self, request):
        return Response(service.lab_payload(request.user))


class LabCompleteView(_LearnView):
    """POST /api/learn/lab/<slug>/complete/ — the browser's checks passed."""

    def post(self, request, slug):
        try:
            xp = service.complete_lab_exercise(request.user, slug)
        except service.LearningError:
            return Response({"detail": "Not found."}, status=status.HTTP_404_NOT_FOUND)
        return Response({"completed": True, "xp_awarded": xp})


class CertificateListView(_LearnView):
    """GET /api/learn/certificates/ — the signed-in learner's certificates."""

    def get(self, request):
        return Response(
            [
                _certificate_card(c)
                for c in Certificate.objects.filter(user=request.user).select_related("path")
            ]
        )


class CertificateVerifyView(APIView):
    """GET /api/learn/certificates/<code>/ — public, so anyone with the link can verify.

    Shows the holder's name, never their email or other details.
    """

    permission_classes = (AllowAny,)
    authentication_classes: list = []

    def get(self, request, code):
        certificate = get_object_or_404(
            Certificate.objects.select_related("path"), code=code.strip().upper()
        )
        return Response(service.certificate_payload(certificate))
