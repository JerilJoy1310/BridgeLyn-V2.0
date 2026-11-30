"""Newsroom: generation (mock mode), API list/detail, admin generate."""
from __future__ import annotations

import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from apps.newsroom import generation
from apps.newsroom.models import NewsCategory, NewsStory

User = get_user_model()
pytestmark = pytest.mark.django_db


@pytest.fixture
def student(db):
    return User.objects.create_user(
        email="s@example.com", password="verylongpwd123", role="student"
    )


@pytest.fixture
def admin(db):
    return User.objects.create_user(
        email="a@example.com", password="verylongpwd123", role="super_admin"
    )


def _client(user):
    c = APIClient()
    c.force_authenticate(user=user)
    return c


# --- generation -------------------------------------------------------------

def test_generate_story_mock_mode():
    story = generation.generate_story(topic="AI hiring", category=NewsCategory.HIRING)
    assert story.mocked is True  # no provider key in tests
    assert story.title
    assert len(story.key_takeaways) >= 1
    assert story.category == NewsCategory.HIRING


def test_generate_default_set():
    assert generation.generate_default_stories() == len(generation.DEFAULT_TOPICS)
    assert NewsStory.objects.count() == len(generation.DEFAULT_TOPICS)


# --- API --------------------------------------------------------------------

def test_list_and_filter(student):
    generation.generate_default_stories()
    c = _client(student)
    assert c.get("/api/newsroom/").data["count"] == len(generation.DEFAULT_TOPICS)
    careers = c.get(f"/api/newsroom/?category={NewsCategory.CAREERS}")
    assert careers.data["count"] == 1


def test_detail(student):
    story = generation.generate_story(topic="Skills in demand", category=NewsCategory.SKILLS)
    resp = _client(student).get(f"/api/newsroom/{story.id}/")
    assert resp.status_code == 200
    assert resp.data["category"] == NewsCategory.SKILLS


def test_generate_endpoint_admin_only(student, admin):
    assert _client(student).post("/api/newsroom/generate/").status_code == 403
    resp = _client(admin).post("/api/newsroom/generate/")
    assert resp.status_code == 200
    assert resp.data["generated"] == len(generation.DEFAULT_TOPICS)
