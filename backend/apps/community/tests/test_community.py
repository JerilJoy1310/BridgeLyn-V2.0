"""Community links: public list (active only) + admin management."""
from __future__ import annotations

import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from apps.community.models import CommunityLink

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


def test_public_list_shows_active_only(student):
    CommunityLink.objects.create(title="Roadmap.sh", url="https://roadmap.sh", category="learning")
    CommunityLink.objects.create(
        title="Hidden", url="https://x.com", category="tools", is_active=False
    )
    resp = _client(student).get("/api/community/links/")
    assert resp.data["count"] == 1
    assert resp.data["results"][0]["title"] == "Roadmap.sh"


def test_filter_by_category(student):
    CommunityLink.objects.create(title="A", url="https://a.com", category="learning")
    CommunityLink.objects.create(title="B", url="https://b.com", category="careers")
    assert _client(student).get("/api/community/links/?category=careers").data["count"] == 1


def test_admin_can_create_link(admin):
    resp = _client(admin).post(
        "/api/community/admin/links/",
        {"title": "MDN", "url": "https://developer.mozilla.org", "category": "learning"},
        format="json",
    )
    assert resp.status_code == 201
    assert CommunityLink.objects.count() == 1


def test_non_admin_cannot_manage(student):
    assert _client(student).post(
        "/api/community/admin/links/", {"title": "X", "url": "https://x.com"}, format="json"
    ).status_code == 403
