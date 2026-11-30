"""Discovery API: talent search, candidate detail (records a view), who-viewed-me."""
from __future__ import annotations

from django.shortcuts import get_object_or_404
from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsRecruiter
from apps.students.models import StudentProfile

from . import service
from .models import ProfileView
from .serializers import CandidateSerializer, ProfileViewerSerializer

RECENT_VIEWERS = 20


class TalentSearchView(generics.ListAPIView):
    """GET /api/discovery/candidates/?q=&skill=&domain=&verified= — recruiter search."""

    serializer_class = CandidateSerializer
    permission_classes = (IsRecruiter,)

    def get_queryset(self):
        params = self.request.query_params
        return service.search_candidates(
            q=params.get("q", "").strip(),
            skills=params.getlist("skill"),
            domain=params.get("domain", "").strip(),
            verified=params.get("verified") in ("1", "true"),
        )


class CandidateDetailView(APIView):
    """GET /api/discovery/candidates/<user_id>/ — profile detail; records a view."""

    permission_classes = (IsAuthenticated,)

    def get(self, request, user_id):
        profile = get_object_or_404(StudentProfile.objects.select_related("user"), user_id=user_id)
        service.record_view(viewer=request.user, viewed_user=profile.user)
        return Response(CandidateSerializer(profile).data)


class WhoViewedMeView(APIView):
    """GET /api/discovery/profile-views/ — counts + recent viewers for the current user."""

    permission_classes = (IsAuthenticated,)

    def get(self, request):
        qs = ProfileView.objects.filter(viewed_user=request.user).select_related("viewer")
        recent = qs[:RECENT_VIEWERS]
        return Response(
            {
                "total": qs.count(),
                "viewers": ProfileViewerSerializer(recent, many=True).data,
            }
        )
