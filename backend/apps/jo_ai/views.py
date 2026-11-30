"""Jo endpoints — F-JO-01 / F-JO-02 / F-JO-03."""
from __future__ import annotations

from rest_framework import status
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsStudent
from core.ai import LLMError

from .serializers import (
    CareerRoadmapRequestSerializer,
    CareerRoadmapResponseSerializer,
    ResumeAdviceRequestSerializer,
    SkillGapRequestSerializer,
    SkillGapResponseSerializer,
)
from .services import (
    generate_career_roadmap,
    generate_resume_advice,
    generate_skill_gap_report,
)


class _JoBaseView(APIView):
    """Shared Jo view base — students only, narrows LLM errors to 503."""

    permission_classes = (IsStudent,)

    def handle_exception(self, exc):
        if isinstance(exc, LLMError):
            return Response(
                {"detail": "Jo is temporarily unavailable. Please try again."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )
        return super().handle_exception(exc)


class CareerRoadmapView(_JoBaseView):
    """POST /api/jo/roadmap — generate + persist a roadmap."""

    def post(self, request, *args, **kwargs):
        serializer = CareerRoadmapRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        roadmap = generate_career_roadmap(
            student=request.user,
            **serializer.validated_data,
        )
        return Response(
            CareerRoadmapResponseSerializer(roadmap).data,
            status=status.HTTP_201_CREATED,
        )


class SkillGapView(_JoBaseView):
    """POST /api/jo/skill-gap — analyse the gap to a target role."""

    def post(self, request, *args, **kwargs):
        serializer = SkillGapRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        report = generate_skill_gap_report(
            student=request.user,
            **serializer.validated_data,
        )
        return Response(
            SkillGapResponseSerializer(report).data,
            status=status.HTTP_201_CREATED,
        )


class ResumeAdviceView(_JoBaseView):
    """POST /api/jo/resume-advice — plain-text résumé feedback."""

    def post(self, request, *args, **kwargs):
        serializer = ResumeAdviceRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        result = generate_resume_advice(**serializer.validated_data)
        return Response(result, status=status.HTTP_200_OK)
