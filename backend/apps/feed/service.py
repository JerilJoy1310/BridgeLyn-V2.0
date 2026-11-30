"""Feed write operations (Phase 3.5).

Each mutation emits a bus event (``post.created`` / ``post.liked`` /
``post.reposted``) so consumers (gamification XP, future notifications/realtime)
react without coupling to the feed. Like toggling keeps ``like_count`` consistent
under a row lock.
"""
from __future__ import annotations

from django.db import transaction
from django.db.models import F

from apps.events import publisher, types

from .models import Post, PostLike


def create_post(*, author, body: str, category: str = "") -> Post:
    """Create a post and announce it on the bus."""
    with transaction.atomic():
        post = Post.objects.create(author=author, body=body.strip(), category=category.strip())
        publisher.publish_event(
            event_type=types.POST_CREATED,
            aggregate_type="post",
            aggregate_id=str(post.id),
            payload={"post_id": str(post.id), "author_id": str(author.id)},
        )
    return post


def repost(*, author, original: Post, body: str = "") -> Post:
    """Repost an existing post (optionally with a comment)."""
    with transaction.atomic():
        post = Post.objects.create(author=author, body=body.strip(), repost_of=original)
        Post.objects.filter(pk=original.pk).update(repost_count=F("repost_count") + 1)
        publisher.publish_event(
            event_type=types.POST_REPOSTED,
            aggregate_type="post",
            aggregate_id=str(post.id),
            payload={
                "post_id": str(post.id),
                "author_id": str(author.id),
                "original_post_id": str(original.id),
                "original_author_id": str(original.author_id),
            },
        )
    return post


def toggle_like(*, post: Post, user) -> tuple[bool, int]:
    """Like or unlike a post. Returns (liked_now, like_count)."""
    with transaction.atomic():
        locked = Post.objects.select_for_update().get(pk=post.pk)
        existing = PostLike.objects.filter(post=locked, user=user).first()
        if existing is not None:
            existing.delete()
            Post.objects.filter(pk=locked.pk).update(like_count=F("like_count") - 1)
            liked_now = False
        else:
            PostLike.objects.create(post=locked, user=user)
            Post.objects.filter(pk=locked.pk).update(like_count=F("like_count") + 1)
            liked_now = True
            publisher.publish_event(
                event_type=types.POST_LIKED,
                aggregate_type="post",
                aggregate_id=str(locked.pk),
                payload={
                    "post_id": str(locked.pk),
                    "author_id": str(locked.author_id),
                    "liker_id": str(user.id),
                },
            )
    return liked_now, Post.objects.values_list("like_count", flat=True).get(pk=post.pk)
