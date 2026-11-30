"""Assessment Center API: items, submit, latest result."""
from __future__ import annotations

from rest_framework import status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from . import service
from .items import TRAIT_LABELS, public_items
from .models import AssessmentResult


class ItemsView(APIView):
    """GET /api/assessments/items/ — the questionnaire (trait/reverse hidden)."""

    permission_classes = (IsAuthenticated,)

    def get(self, request):
        return Response({"instrument": "mini-ipip", "items": public_items()})


class SubmitView(APIView):
    """POST /api/assessments/submit/ — {responses: {item_id: 1..5}} → scored result."""

    permission_classes = (IsAuthenticated,)

    def post(self, request):
        responses = request.data.get("responses")
        if not isinstance(responses, dict):
            return Response(
                {"detail": "responses must be an object of item_id -> 1..5."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            result = service.submit_assessment(user=request.user, responses=responses)
        except service.AssessmentError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        return Response(
            {"scores": result.scores, "labels": TRAIT_LABELS, "created_at": result.created_at},
            status=status.HTTP_201_CREATED,
        )


class MyResultView(APIView):
    """GET /api/assessments/me/ — the user's latest result (or null)."""

    permission_classes = (IsAuthenticated,)

    def get(self, request):
        result = AssessmentResult.objects.filter(user=request.user).first()
        if result is None:
            return Response({"scores": None, "labels": TRAIT_LABELS})
        return Response(
            {"scores": result.scores, "labels": TRAIT_LABELS, "created_at": result.created_at}
        )
