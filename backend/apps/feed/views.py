"""Feed API: cursor-paginated list, create, like toggle."""
from __future__ import annotations

from rest_framework import generics, status
from rest_framework.pagination import CursorPagination
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from . import service
from .models import Post, PostLike
from .serializers import CreatePostSerializer, PostSerializer


class FeedCursorPagination(CursorPagination):
    page_size = 20
    ordering = ("-created_at", "-id")


class FeedListCreateView(generics.ListCreateAPIView):
    """GET (cursor-paginated feed) + POST (create a post) /api/feed/posts/."""

    permission_classes = (IsAuthenticated,)
    pagination_class = FeedCursorPagination

    def get_queryset(self):
        return Post.objects.select_related("author", "repost_of", "repost_of__author")

    def get_serializer_class(self):
        return CreatePostSerializer if self.request.method == "POST" else PostSerializer

    _liked_ids: set = set()

    def get_serializer_context(self):
        ctx = super().get_serializer_context()
        ctx["liked_ids"] = self._liked_ids
        return ctx

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)
        self._liked_ids = set(
            PostLike.objects.filter(
                user=request.user, post__in=[p.id for p in page]
            ).values_list("post_id", flat=True)
        )
        serializer = self.get_serializer(page, many=True)
        return self.get_paginated_response(serializer.data)

    def create(self, request, *args, **kwargs):
        serializer = CreatePostSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        post = service.create_post(
            author=request.user,
            body=serializer.validated_data["body"],
            category=serializer.validated_data["category"],
        )
        return Response(PostSerializer(post).data, status=status.HTTP_201_CREATED)


class LikeToggleView(APIView):
    """POST /api/feed/posts/<id>/like/ — toggle the current user's like."""

    permission_classes = (IsAuthenticated,)

    def post(self, request, id):
        try:
            post = Post.objects.get(id=id)
        except Post.DoesNotExist:
            return Response({"detail": "Post not found."}, status=status.HTTP_404_NOT_FOUND)
        liked, count = service.toggle_like(post=post, user=request.user)
        return Response({"liked": liked, "like_count": count})


class RepostView(APIView):
    """POST /api/feed/posts/<id>/repost/ — repost a post, optional comment."""

    permission_classes = (IsAuthenticated,)

    def post(self, request, id):
        try:
            original = Post.objects.get(id=id)
        except Post.DoesNotExist:
            return Response({"detail": "Post not found."}, status=status.HTTP_404_NOT_FOUND)
        post = service.repost(
            author=request.user, original=original, body=request.data.get("body", "")
        )
        return Response(PostSerializer(post).data, status=status.HTTP_201_CREATED)
