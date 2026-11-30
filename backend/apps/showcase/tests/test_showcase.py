"""Student showcase: owner CRUD + public visibility."""
from __future__ import annotations

import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from apps.showcase.models import ShowcaseProject

User = get_user_model()
pytestmark = pytest.mark.django_db


@pytest.fixture
def student(db):
    return User.objects.create_user(
        email="s@example.com", password="verylongpwd123", role="student"
    )


def _client(user):
    c = APIClient()
    c.force_authenticate(user=user)
    return c


def test_create_and_list_own_projects(student):
    c = _client(student)
    resp = c.post(
        "/api/showcase/projects/",
        {"title": "My app", "description": "cool", "tags": ["react", "django"]},
        format="json",
    )
    assert resp.status_code == 201
    assert str(resp.data["owner"]) == str(student.id)
    listing = c.get("/api/showcase/projects/")
    assert listing.data["count"] == 1


def test_owner_only_sees_own(student):
    other = User.objects.create_user(
        email="o@example.com", password="verylongpwd123", role="student"
    )
    ShowcaseProject.objects.create(owner=other, title="Theirs")
    c = _client(student)
    assert c.get("/api/showcase/projects/").data["count"] == 0


def test_public_list_shows_published_only(student):
    ShowcaseProject.objects.create(owner=student, title="Published", is_published=True)
    ShowcaseProject.objects.create(owner=student, title="Hidden", is_published=False)
    viewer = User.objects.create_user(
        email="v@example.com", password="verylongpwd123", role="mentor"
    )
    c = _client(viewer)
    resp = c.get(f"/api/showcase/public/?owner={student.id}")
    assert resp.data["count"] == 1
    assert resp.data["results"][0]["title"] == "Published"


def test_update_and_delete_own(student):
    project = ShowcaseProject.objects.create(owner=student, title="Old")
    c = _client(student)
    upd = c.patch(
        f"/api/showcase/projects/{project.id}/", {"title": "New"}, format="json"
    )
    assert upd.status_code == 200 and upd.data["title"] == "New"
    dele = c.delete(f"/api/showcase/projects/{project.id}/")
    assert dele.status_code == 204
    assert ShowcaseProject.objects.count() == 0


def test_cannot_edit_others_project(student):
    other = User.objects.create_user(
        email="o2@example.com", password="verylongpwd123", role="student"
    )
    project = ShowcaseProject.objects.create(owner=other, title="Theirs")
    c = _client(student)
    resp = c.patch(f"/api/showcase/projects/{project.id}/", {"title": "Hacked"}, format="json")
    assert resp.status_code == 404
