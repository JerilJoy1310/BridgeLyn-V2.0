"""Community feed: posts, like toggle, reposts, cursor pagination, events."""
from __future__ import annotations

import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from apps.events import types
from apps.events.models import OutboxEvent
from apps.feed import service
from apps.feed.models import Post, PostLike

User = get_user_model()
pytestmark = pytest.mark.django_db


@pytest.fixture
def author(db):
    return User.objects.create_user(
        email="a@example.com", password="verylongpwd123", role="student"
    )


@pytest.fixture
def liker(db):
    return User.objects.create_user(
        email="l@example.com", password="verylongpwd123", role="student"
    )


def _client(user):
    c = APIClient()
    c.force_authenticate(user=user)
    return c


# --- service ----------------------------------------------------------------

def test_create_post_emits_event(author):
    post = service.create_post(author=author, body="Hello feed")
    assert post.body == "Hello feed"
    assert OutboxEvent.objects.filter(event_type=types.POST_CREATED).count() == 1


def test_toggle_like_likes_then_unlikes(author, liker):
    post = service.create_post(author=author, body="x")
    liked, count = service.toggle_like(post=post, user=liker)
    assert liked is True and count == 1
    assert OutboxEvent.objects.filter(event_type=types.POST_LIKED).count() == 1
    liked, count = service.toggle_like(post=post, user=liker)
    assert liked is False and count == 0
    assert PostLike.objects.count() == 0


def test_repost_increments_original(author, liker):
    original = service.create_post(author=author, body="original")
    rp = service.repost(author=liker, original=original, body="great point")
    assert rp.repost_of_id == original.id
    original.refresh_from_db()
    assert original.repost_count == 1
    assert OutboxEvent.objects.filter(event_type=types.POST_REPOSTED).count() == 1


# --- API --------------------------------------------------------------------

def test_create_and_list_feed(author):
    c = _client(author)
    resp = c.post("/api/feed/posts/", {"body": "First post"}, format="json")
    assert resp.status_code == 201
    listing = c.get("/api/feed/posts/")
    assert listing.status_code == 200
    assert listing.data["results"][0]["body"] == "First post"
    assert "next" in listing.data  # cursor pagination envelope


def test_like_via_api_sets_liked_by_me(author, liker):
    service.create_post(author=author, body="like me")
    post = Post.objects.first()
    c = _client(liker)
    resp = c.post(f"/api/feed/posts/{post.id}/like/")
    assert resp.status_code == 200
    assert resp.data["liked"] is True and resp.data["like_count"] == 1
    listing = c.get("/api/feed/posts/")
    assert listing.data["results"][0]["liked_by_me"] is True


def test_cursor_pagination_pages_through(author):
    for i in range(25):
        service.create_post(author=author, body=f"post {i}")
    c = _client(author)
    first = c.get("/api/feed/posts/")
    assert len(first.data["results"]) == 20
    assert first.data["next"]
    second = c.get(first.data["next"])
    assert len(second.data["results"]) == 5
