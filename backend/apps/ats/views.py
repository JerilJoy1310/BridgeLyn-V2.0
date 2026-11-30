"""ATS endpoints."""
from __future__ import annotations

from rest_framework import generics, status
from rest_framework.parsers import FormParser, MultiPartParser
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsStudent

from .models import ResumeAnalysis
from .parsers import ResumeParseError
from .serializers import ResumeAnalysisSerializer, ResumeUploadSerializer
from .services import analyse_resume


class ResumeAnalyseView(APIView):
    """POST /api/ats/analyse — upload résumé, return score + analysis."""

    permission_classes = (IsStudent,)
    parser_classes = (MultiPartParser, FormParser)

    def post(self, request, *args, **kwargs):
        serializer = ResumeUploadSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        uploaded = serializer.validated_data["file"]
        target_role = serializer.validated_data.get("target_role", "")
        try:
            analysis = analyse_resume(
                student=request.user,
                filename=uploaded.name,
                blob=uploaded.read(),
                target_role=target_role,
            )
        except ResumeParseError as exc:
            return Response(
                {"detail": str(exc)},
                status=status.HTTP_400_BAD_REQUEST,
            )
        return Response(
            ResumeAnalysisSerializer(analysis).data,
            status=status.HTTP_201_CREATED,
        )


class ResumeAnalysisListView(generics.ListAPIView):
    """GET /api/ats/analyses — student's analysis history."""

    permission_classes = (IsStudent,)
    serializer_class = ResumeAnalysisSerializer

    def get_queryset(self):
        return ResumeAnalysis.objects.filter(student=self.request.user)
