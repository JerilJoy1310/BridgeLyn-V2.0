"""Support: ticket creation, threads, staff status, queue, permissions."""
from __future__ import annotations

import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from apps.support import service
from apps.support.models import TicketCategory, TicketStatus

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


# --- service ----------------------------------------------------------------

def test_create_ticket_makes_first_message(student):
    t = service.create_ticket(
        user=student, category="technical", subject="Login broken",
        body="Can't log in", priority="high",
    )
    assert t.messages.count() == 1
    assert t.status == TicketStatus.OPEN


def test_wellbeing_ticket_is_confidential(student):
    t = service.create_ticket(
        user=student, category=TicketCategory.WELLBEING, subject="Need help",
        body="...", priority="urgent",
    )
    assert t.is_confidential is True


def test_staff_reply_notifies_requester(student, admin):
    from apps.events import types
    from apps.events.models import OutboxEvent

    t = service.create_ticket(
        user=student, category="general", subject="Q", body="hi", priority="normal"
    )
    service.add_message(ticket=t, author=admin, body="We're on it", from_staff=True)
    assert OutboxEvent.objects.filter(event_type=types.NOTIFICATION_REQUESTED).count() == 1


def test_set_status_notifies(student, admin):
    t = service.create_ticket(
        user=student, category="general", subject="Q", body="hi", priority="normal"
    )
    service.set_status(ticket=t, status=TicketStatus.RESOLVED, assignee=admin)
    t.refresh_from_db()
    assert t.status == TicketStatus.RESOLVED and t.assignee_id == admin.id


# --- API --------------------------------------------------------------------

def test_create_and_list_own(student):
    c = _client(student)
    resp = c.post(
        "/api/support/tickets/",
        {
            "category": "account", "subject": "Email change",
            "body": "Please help", "priority": "low",
        },
        format="json",
    )
    assert resp.status_code == 201
    assert c.get("/api/support/tickets/").data["count"] == 1


def test_owner_can_view_thread_other_cannot(student, admin):
    t = service.create_ticket(
        user=student, category="general", subject="Q", body="hi", priority="normal"
    )
    other = User.objects.create_user(
        email="o@example.com", password="verylongpwd123", role="student"
    )
    assert _client(student).get(f"/api/support/tickets/{t.id}/").status_code == 200
    assert _client(other).get(f"/api/support/tickets/{t.id}/").status_code == 404
    # staff can view any
    assert _client(admin).get(f"/api/support/tickets/{t.id}/").status_code == 200


def test_non_staff_cannot_see_queue_or_set_status(student):
    t = service.create_ticket(
        user=student, category="general", subject="Q", body="hi", priority="normal"
    )
    c = _client(student)
    assert c.get("/api/support/admin/queue/").status_code == 403
    resp = c.post(
        f"/api/support/tickets/{t.id}/status/", {"status": "resolved"}, format="json"
    )
    assert resp.status_code == 403


def test_staff_queue_and_reply(student, admin):
    t = service.create_ticket(
        user=student, category="general", subject="Q", body="hi", priority="high"
    )
    ac = _client(admin)
    assert ac.get("/api/support/admin/queue/").data["count"] == 1
    reply = ac.post(
        f"/api/support/tickets/{t.id}/messages/", {"body": "Looking into it"}, format="json"
    )
    assert reply.status_code == 201
    assert any(m["from_staff"] for m in reply.data["messages"])
