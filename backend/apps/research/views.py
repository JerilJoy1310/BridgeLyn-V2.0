"""Research hub API (ADR-029)."""
from __future__ import annotations

from django.db import IntegrityError, transaction
from rest_framework import generics, serializers, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from core.ai import LLMError

from . import service
from .models import ResearchProfile, SavedPaper


class SavedPaperSerializer(serializers.ModelSerializer):
    class Meta:
        model = SavedPaper
        fields = (
            "id",
            "work_id",
            "title",
            "authors",
            "year",
            "venue",
            "url",
            "doi",
            "is_oa",
            "status",
            "notes",
            "created_at",
        )
        read_only_fields = ("id", "created_at")


class ResearchProfileSerializer(serializers.ModelSerializer):
    # Accepts a full https://orcid.org/… link and stores the bare iD.
    orcid = serializers.CharField(max_length=60, allow_blank=True, required=False)
    interests = serializers.ListField(
        child=serializers.CharField(max_length=60), max_length=12, required=False
    )

    class Meta:
        model = ResearchProfile
        fields = ("orcid", "scholar_url", "interests")

    def validate_orcid(self, value: str) -> str:
        value = value.strip().upper().removeprefix("HTTPS://ORCID.ORG/")
        if value and not service.orcid_is_valid(value):
            raise serializers.ValidationError("That isn't a valid ORCID iD (0000-0000-0000-0000).")
        return value

    def validate_scholar_url(self, value: str) -> str:
        if value and "scholar.google." not in value:
            raise serializers.ValidationError("Use your Google Scholar profile link.")
        return value


class SearchView(APIView):
    """GET /api/research/search/?q=&oa=1&from_year=2020&page=1"""

    permission_classes = (IsAuthenticated,)

    def get(self, request):
        query = (request.query_params.get("q") or "").strip()
        if len(query) < 2:
            return Response({"count": 0, "page": 1, "results": []})
        try:
            from_year = int(request.query_params.get("from_year") or 0) or None
            page = max(1, min(int(request.query_params.get("page") or 1), 20))
        except ValueError:
            return Response({"detail": "Invalid year or page."}, status=status.HTTP_400_BAD_REQUEST)
        try:
            data = service.search_works(
                query[:200],
                open_access=request.query_params.get("oa") in {"1", "true"},
                from_year=from_year,
                page=page,
            )
        except service.ResearchUnavailable as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_503_SERVICE_UNAVAILABLE)
        saved = set(SavedPaper.objects.filter(user=request.user).values_list("work_id", flat=True))
        for item in data["results"]:
            item["saved"] = item["work_id"] in saved
        return Response(data)


class ReadingListView(generics.ListCreateAPIView):
    """GET/POST /api/research/reading-list/"""

    permission_classes = (IsAuthenticated,)
    serializer_class = SavedPaperSerializer
    pagination_class = None

    def get_queryset(self):
        return SavedPaper.objects.filter(user=self.request.user)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            with transaction.atomic():
                paper = serializer.save(user=request.user)
        except IntegrityError:
            return Response(
                {"detail": "This paper is already on your reading list."},
                status=status.HTTP_409_CONFLICT,
            )
        return Response(self.get_serializer(paper).data, status=status.HTTP_201_CREATED)


class ReadingListItemView(generics.RetrieveUpdateDestroyAPIView):
    """PATCH/DELETE /api/research/reading-list/<id>/ — status and notes."""

    permission_classes = (IsAuthenticated,)
    serializer_class = SavedPaperSerializer

    def get_queryset(self):
        return SavedPaper.objects.filter(user=self.request.user)


class ProfileView(APIView):
    """GET/PATCH /api/research/profile/ — ORCID iD, Google Scholar and interests."""

    permission_classes = (IsAuthenticated,)

    def get(self, request):
        profile, _ = ResearchProfile.objects.get_or_create(user=request.user)
        return Response(ResearchProfileSerializer(profile).data)

    def patch(self, request):
        profile, _ = ResearchProfile.objects.get_or_create(user=request.user)
        serializer = ResearchProfileSerializer(profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(serializer.data)


class ExplainSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=500)
    abstract = serializers.CharField(max_length=6000, allow_blank=True, required=False, default="")


class ExplainView(APIView):
    """POST /api/research/explain/ — Jo explains a paper simply, in your language."""

    permission_classes = (IsAuthenticated,)

    def post(self, request):
        data = ExplainSerializer(data=request.data)
        data.is_valid(raise_exception=True)
        try:
            return Response(service.explain_paper(request.user, **data.validated_data))
        except LLMError:
            return Response(
                {"detail": "Jo is temporarily unavailable. Please try again."},
                status=status.HTTP_503_SERVICE_UNAVAILABLE,
            )

