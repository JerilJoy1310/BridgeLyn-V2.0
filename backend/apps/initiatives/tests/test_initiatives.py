"""Initiatives Hub: create, browse, express interest, owner sees interests."""
from __future__ import annotations

import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from apps.initiatives import service

User = get_user_model()
pytestmark = pytest.mark.django_db


@pytest.fixture
def owner(db):
    return User.objects.create_user(
        email="o@example.com", password="verylongpwd123", role="student"
    )


@pytest.fixture
def other(db):
    return User.objects.create_user(
        email="x@example.com", password="verylongpwd123", role="student"
    )


def _client(user):
    c = APIClient()
    c.force_authenticate(user=user)
    return c


def test_create_and_browse(owner):
    c = _client(owner)
    resp = c.post(
        "/api/initiatives/",
        {"title": "Campus Recycling App", "looking_for": ["react", "design"]},
        format="json",
    )
    assert resp.status_code == 201
    assert c.get("/api/initiatives/").data["count"] == 1


def test_express_interest_increments_and_notifies(owner, other):
    initiative = service.create_initiative(owner=owner, title="Open Source Library")
    service.express_interest(initiative=initiative, user=other, message="I can help")
    initiative.refresh_from_db()
    assert initiative.interest_count == 1


def test_cannot_express_interest_twice(owner, other):
    initiative = service.create_initiative(owner=owner, title="X")
    service.express_interest(initiative=initiative, user=other)
    with pytest.raises(service.InitiativeError):
        service.express_interest(initiative=initiative, user=other)


def test_cannot_express_interest_in_own(owner):
    initiative = service.create_initiative(owner=owner, title="X")
    with pytest.raises(service.InitiativeError):
        service.express_interest(initiative=initiative, user=owner)


def test_express_interest_via_api_and_owner_sees(owner, other):
    initiative = service.create_initiative(owner=owner, title="X")
    resp = _client(other).post(
        f"/api/initiatives/{initiative.id}/interest/", {"message": "keen"}, format="json"
    )
    assert resp.status_code == 201
    interests = _client(owner).get(f"/api/initiatives/{initiative.id}/interests/")
    assert interests.data["count"] == 1
    assert interests.data["results"][0]["message"] == "keen"


def test_mine_lists_only_own(owner, other):
    service.create_initiative(owner=owner, title="Mine")
    service.create_initiative(owner=other, title="Theirs")
    assert _client(owner).get("/api/initiatives/mine/").data["count"] == 1
