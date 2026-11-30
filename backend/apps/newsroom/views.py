"""Newsroom API: list/detail stories + admin-triggered generation."""
from __future__ import annotations

from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsSuperAdmin

from . import generation
from .models import NewsStory
from .serializers import NewsStorySerializer


class NewsListView(generics.ListAPIView):
    """GET /api/newsroom/?category= — published stories."""

    serializer_class = NewsStorySerializer
    permission_classes = (IsAuthenticated,)

    def get_queryset(self):
        qs = NewsStory.objects.filter(is_published=True)
        category = self.request.query_params.get("category")
        if category:
            qs = qs.filter(category=category)
        return qs


class NewsDetailView(generics.RetrieveAPIView):
    """GET /api/newsroom/<id>/ — a single story."""

    serializer_class = NewsStorySerializer
    permission_classes = (IsAuthenticated,)
    lookup_field = "id"
    queryset = NewsStory.objects.filter(is_published=True)


class GenerateView(APIView):
    """POST /api/newsroom/generate/ — generate the default story set (Super Admin)."""

    permission_classes = (IsSuperAdmin,)

    def post(self, request):
        count = generation.generate_default_stories()
        return Response({"generated": count})
