"""Free video lessons on every path (ADR-032)."""

from __future__ import annotations

import re

import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from apps.learning.content import PATHS
from apps.learning.content.videos import VIDEOS, videos_for
from apps.learning.loader import load_library

User = get_user_model()
YOUTUBE_ID = re.compile(r"^[A-Za-z0-9_-]{11}$")


def test_every_path_has_videos():
    slugs = {path["slug"] for path in PATHS}
    assert set(VIDEOS) == slugs
    for slug in slugs:
        videos = VIDEOS[slug]
        assert len(videos) >= 2, slug
        ids = [video["id"] for video in videos]
        assert len(ids) == len(set(ids)), slug
        for video in videos:
            assert YOUTUBE_ID.match(video["id"]), video
            assert video["title"].strip() and video["channel"].strip(), video


def test_videos_for_returns_copies():
    videos_for("python-programming")[0]["title"] = "changed"
    assert VIDEOS["python-programming"][0]["title"] != "changed"
    assert videos_for("no-such-path") == []


@pytest.mark.django_db
def test_path_detail_and_cards_carry_videos():
    load_library()
    student = User.objects.create_user(
        email="v@example.com", password="verylongpwd123", role="student"
    )
    client = APIClient()
    client.force_authenticate(user=student)

    detail = client.get("/api/learn/paths/sql-databases/").data
    assert detail["video_lessons"] == VIDEOS["sql-databases"]
    assert detail["videos"] == len(VIDEOS["sql-databases"])

    cards = client.get("/api/learn/paths/").data
    rows = cards if isinstance(cards, list) else cards["results"]
    assert all(row["videos"] >= 2 for row in rows)
