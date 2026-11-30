"""Community feed models (Phase 3.5).

Posts + likes + reposts with a denormalised ``like_count`` so the feed list is a
cheap ordered read (cursor-paginated). In-core behind a clean app boundary;
satellite extraction (own schema + read cache) deferred per ADR-014/021.
"""
from __future__ import annotations

import uuid

from django.conf import settings
from django.db import models


class Post(models.Model):
    """A feed post. A repost references the original via ``repost_of``."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="posts",
    )
    body = models.TextField(max_length=2000, blank=True, default="")
    category = models.CharField(max_length=40, blank=True, default="")
    repost_of = models.ForeignKey(
        "self",
        null=True,
        blank=True,
        on_delete=models.SET_NULL,
        related_name="reposts",
    )

    like_count = models.PositiveIntegerField(default=0)
    repost_count = models.PositiveIntegerField(default=0)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "feed_post"
        ordering = ("-created_at", "-id")
        indexes = [models.Index(fields=["-created_at", "-id"], name="feed_post_recent_idx")]

    def __str__(self) -> str:
        return f"Post<{self.author_id} {self.id}>"


class PostLike(models.Model):
    """A user's like on a post. One per (post, user)."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    post = models.ForeignKey(Post, on_delete=models.CASCADE, related_name="likes")
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="post_likes",
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "feed_post_like"
        constraints = [
            models.UniqueConstraint(fields=["post", "user"], name="unique_like_per_user_post"),
        ]

    def __str__(self) -> str:
        return f"PostLike<{self.post_id} by {self.user_id}>"
