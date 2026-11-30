"""Events & Conferences: create, register, capacity, dedupe, my events."""
from __future__ import annotations

from datetime import timedelta

import pytest
from django.contrib.auth import get_user_model
from django.utils import timezone
from rest_framework.test import APIClient

from apps.conferences import service
from apps.events import types
from apps.events.models import OutboxEvent

User = get_user_model()
pytestmark = pytest.mark.django_db


@pytest.fixture
def host(db):
    return User.objects.create_user(email="h@example.com", password="verylongpwd123", role="mentor")


@pytest.fixture
def attendee(db):
    return User.objects.create_user(
        email="a@example.com", password="verylongpwd123", role="student"
    )


def _event(host, *, starts_in=timedelta(days=2), capacity=0):
    return service.create_event(
        host=host, title="Career Fair", starts_at=timezone.now() + starts_in, capacity=capacity
    )


def _client(user):
    c = APIClient()
    c.force_authenticate(user=user)
    return c


# --- service ----------------------------------------------------------------

def test_register_increments_and_notifies(host, attendee):
    event = _event(host)
    service.register(event=event, user=attendee)
    event.refresh_from_db()
    assert event.registration_count == 1
    assert OutboxEvent.objects.filter(event_type=types.NOTIFICATION_REQUESTED).count() == 1


def test_duplicate_registration_rejected(host, attendee):
    event = _event(host)
    service.register(event=event, user=attendee)
    with pytest.raises(service.EventError):
        service.register(event=event, user=attendee)


def test_capacity_enforced(host, attendee):
    event = _event(host, capacity=1)
    service.register(event=event, user=attendee)
    other = User.objects.create_user(
        email="o@example.com", password="verylongpwd123", role="student"
    )
    with pytest.raises(service.EventError):
        service.register(event=event, user=other)


def test_cannot_register_past_event(host, attendee):
    event = _event(host, starts_in=timedelta(days=-1))
    with pytest.raises(service.EventError):
        service.register(event=event, user=attendee)


def test_cancel_decrements(host, attendee):
    event = _event(host)
    service.register(event=event, user=attendee)
    assert service.cancel_registration(event=event, user=attendee) is True
    event.refresh_from_db()
    assert event.registration_count == 0


# --- API --------------------------------------------------------------------

def test_browse_excludes_past(host, attendee):
    _event(host, starts_in=timedelta(days=3))
    _event(host, starts_in=timedelta(days=-3))
    assert _client(attendee).get("/api/conferences/").data["count"] == 1


def test_create_and_register_via_api(host, attendee):
    c = _client(host)
    resp = c.post(
        "/api/conferences/",
        {
            "title": "Workshop",
            "category": "workshop",
            "starts_at": (timezone.now() + timedelta(days=1)).isoformat(),
        },
        format="json",
    )
    assert resp.status_code == 201
    event_id = resp.data["id"]
    reg = _client(attendee).post(f"/api/conferences/{event_id}/register/")
    assert reg.status_code == 201
    assert _client(attendee).get("/api/conferences/my-registrations/").data["count"] == 1


def test_host_sees_attendees(host, attendee):
    event = _event(host)
    service.register(event=event, user=attendee)
    assert _client(host).get(f"/api/conferences/{event.id}/attendees/").data["count"] == 1
