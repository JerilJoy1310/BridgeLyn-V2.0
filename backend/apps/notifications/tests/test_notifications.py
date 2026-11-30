"""Notifications: creation idempotency, bus handlers, API."""
from __future__ import annotations

import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from apps.events import types
from apps.events.consumer import Event
from apps.notifications import handlers, service
from apps.notifications.models import Notification

User = get_user_model()
pytestmark = pytest.mark.django_db


@pytest.fixture
def user(db):
    return User.objects.create_user(
        email="u@example.com", password="verylongpwd123", role="student"
    )


def _event(payload, event_id="evt-1", etype=types.NOTIFICATION_REQUESTED):
    return Event(id=event_id, type=etype, aggregate_type="x", aggregate_id="a", payload=payload)


# --- service ----------------------------------------------------------------

def test_create_notification(user):
    n, created = service.create_notification(
        recipient_id=user.id, kind="general", title="Hi", body="there", event_id="e1"
    )
    assert created is True
    assert Notification.objects.filter(recipient=user).count() == 1


def test_create_notification_idempotent(user):
    service.create_notification(recipient_id=user.id, kind="general", title="Hi", event_id="e1")
    _, created = service.create_notification(
        recipient_id=user.id, kind="general", title="Hi", event_id="e1"
    )
    assert created is False
    assert Notification.objects.filter(recipient=user).count() == 1


# --- handlers ---------------------------------------------------------------

def test_requested_fans_out_to_recipients(db):
    a = User.objects.create_user(email="a@example.com", password="verylongpwd123", role="student")
    b = User.objects.create_user(email="b@example.com", password="verylongpwd123", role="mentor")
    handlers.on_notification_requested(
        _event(
            {
                "kind": "session_reminder",
                "lead": "1h",
                "topic": "Resume review",
                "recipient_user_ids": [str(a.id), str(b.id)],
            }
        )
    )
    assert Notification.objects.filter(kind="session_reminder").count() == 2
    n = Notification.objects.filter(recipient=a).first()
    assert "1 hour" in n.body


def test_requested_redelivery_is_noop(user):
    ev = _event({"kind": "session_no_show", "recipient_user_ids": [str(user.id)]})
    handlers.on_notification_requested(ev)
    handlers.on_notification_requested(ev)
    assert Notification.objects.filter(recipient=user).count() == 1


# --- API --------------------------------------------------------------------

def test_list_and_unread_count(user):
    service.create_notification(recipient_id=user.id, kind="general", title="One", event_id="e1")
    service.create_notification(recipient_id=user.id, kind="general", title="Two", event_id="e2")
    client = APIClient()
    client.force_authenticate(user=user)
    assert client.get("/api/notifications/").data["count"] == 2
    assert client.get("/api/notifications/unread-count/").data["unread"] == 2


def test_mark_all_read(user):
    service.create_notification(recipient_id=user.id, kind="general", title="One", event_id="e1")
    client = APIClient()
    client.force_authenticate(user=user)
    resp = client.post("/api/notifications/read-all/")
    assert resp.data["updated"] == 1
    assert client.get("/api/notifications/unread-count/").data["unread"] == 0


def test_user_only_sees_own(user):
    other = User.objects.create_user(
        email="o@example.com", password="verylongpwd123", role="student"
    )
    service.create_notification(recipient_id=other.id, kind="general", title="X", event_id="e1")
    client = APIClient()
    client.force_authenticate(user=user)
    assert client.get("/api/notifications/").data["count"] == 0
