"""Student showcase API: owner CRUD + public published list."""
from __future__ import annotations

from rest_framework import generics
from rest_framework.permissions import IsAuthenticated

from .models import ShowcaseProject
from .serializers import ShowcaseProjectSerializer


class MyProjectsView(generics.ListCreateAPIView):
    """GET/POST /api/showcase/projects/ — the current user's own projects."""

    serializer_class = ShowcaseProjectSerializer
    permission_classes = (IsAuthenticated,)

    def get_queryset(self):
        return ShowcaseProject.objects.filter(owner=self.request.user)

    def perform_create(self, serializer):
        serializer.save(owner=self.request.user)


class ProjectDetailView(generics.RetrieveUpdateDestroyAPIView):
    """GET/PATCH/DELETE /api/showcase/projects/<id>/ — own projects only."""

    serializer_class = ShowcaseProjectSerializer
    permission_classes = (IsAuthenticated,)
    lookup_field = "id"

    def get_queryset(self):
        return ShowcaseProject.objects.filter(owner=self.request.user)


class PublicProjectsView(generics.ListAPIView):
    """GET /api/showcase/public/?owner=<user_id> — published projects."""

    serializer_class = ShowcaseProjectSerializer
    permission_classes = (IsAuthenticated,)

    def get_queryset(self):
        qs = ShowcaseProject.objects.filter(is_published=True).select_related("owner")
        owner = self.request.query_params.get("owner")
        if owner:
            qs = qs.filter(owner_id=owner)
        return qs
