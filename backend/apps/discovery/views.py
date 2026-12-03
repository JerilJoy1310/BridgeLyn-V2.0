"""Discovery API: talent search, candidate detail (records a view), who-viewed-me."""
from __future__ import annotations

from django.shortcuts import get_object_or_404
from rest_framework import generics
from rest_framework.permissions import BasePermission, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import UserRole
from apps.learning import service as learning
from apps.students.models import StudentProfile

from . import service
from .models import ProfileView
from .serializers import CandidateSerializer, ProfileViewerSerializer

RECENT_VIEWERS = 20


class CanSearchTalent(BasePermission):
    """Recruiters, and mentors Bridgelyn has verified (ADR-032)."""

    message = "Only recruiters and verified mentors can search students."

    def has_permission(self, request, view) -> bool:
        user = request.user
        if not (user and user.is_authenticated):
            return False
        if user.role == UserRole.RECRUITER:
            return True
        if user.role == UserRole.MENTOR:
            from apps.mentors.models import MentorProfile

            return MentorProfile.objects.filter(user=user, is_verified=True).exists()
        return False


class TalentSearchView(generics.ListAPIView):
    """GET /api/discovery/candidates/?q=&skill=&domain=&verified=&proven= — talent search.

    ``skill`` may repeat (or hold "Python, SQL"); people with stronger proof of
    those skills come first, and each card says how each skill is shown.
    """

    serializer_class = CandidateSerializer
    permission_classes = (CanSearchTalent,)

    def get_queryset(self):
        params = self.request.query_params
        return service.search_candidates(
            q=params.get("q", "").strip(),
            skills=self.skills,
            domain=params.get("domain", "").strip(),
            verified=params.get("verified") in ("1", "true"),
            proven=params.get("proven") in ("1", "true"),
        )

    @property
    def skills(self) -> list[str]:
        return service.clean_skills(self.request.query_params.getlist("skill"))

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)
        profiles = list(page if page is not None else queryset)
        ids = [profile.user_id for profile in profiles]
        context = {
            **self.get_serializer_context(),
            "skills": self.skills,
            "proofs": learning.skill_proofs(ids),
            "badges": service.badges_for(ids),
        }
        data = self.get_serializer(profiles, many=True, context=context).data
        return self.get_paginated_response(data) if page is not None else Response(data)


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
