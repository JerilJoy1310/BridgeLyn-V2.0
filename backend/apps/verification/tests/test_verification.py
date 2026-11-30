"""Verification: request, dedupe, admin decision, badges, notification."""
from __future__ import annotations

import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from apps.events import types
from apps.events.models import OutboxEvent
from apps.verification import service
from apps.verification.models import VerificationStatus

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

def test_request_emits_event(student):
    req = service.request_verification(user=student, kind="professional", subject="Senior Eng")
    assert req.status == VerificationStatus.PENDING
    assert OutboxEvent.objects.filter(event_type=types.VERIFICATION_REQUESTED).count() == 1


def test_duplicate_pending_rejected(student):
    service.request_verification(user=student, kind="skill", subject="Python")
    with pytest.raises(service.VerificationError):
        service.request_verification(user=student, kind="skill", subject="Python")


def test_approve_sets_status_and_emits(student, admin):
    req = service.request_verification(user=student, kind="identity")
    service.decide(request=req, reviewer=admin, approve=True, note="looks good")
    req.refresh_from_db()
    assert req.status == VerificationStatus.APPROVED
    assert req.reviewer_id == admin.id
    assert OutboxEvent.objects.filter(event_type=types.VERIFICATION_DECIDED).count() == 1


def test_cannot_decide_twice(student, admin):
    req = service.request_verification(user=student, kind="identity")
    service.decide(request=req, reviewer=admin, approve=True)
    with pytest.raises(service.VerificationError):
        service.decide(request=req, reviewer=admin, approve=False)


# --- API --------------------------------------------------------------------

def test_user_requests_and_lists(student):
    c = _client(student)
    resp = c.post(
        "/api/verification/requests/new/",
        {"kind": "professional", "subject": "Staff Engineer", "evidence_url": "https://x.com/me"},
        format="json",
    )
    assert resp.status_code == 201
    assert c.get("/api/verification/requests/").data["count"] == 1


def test_non_admin_cannot_see_queue(student):
    assert _client(student).get("/api/verification/admin/queue/").status_code == 403


def test_admin_queue_and_decide_then_badge(student, admin):
    req = service.request_verification(user=student, kind="professional")
    ac = _client(admin)
    assert ac.get("/api/verification/admin/queue/").data["count"] == 1
    resp = ac.post(
        f"/api/verification/admin/{req.id}/decide/", {"approve": True}, format="json"
    )
    assert resp.status_code == 200 and resp.data["status"] == "approved"
    # badge now shows for the student
    badges = _client(student).get("/api/verification/badges/").data
    assert "professional" in badges["verified"]


def test_decide_notifies_requester(student, admin):
    import apps.events.handlers  # noqa: F401 — registers core consumer handlers
    from apps.events import consumer, relay, streams
    from apps.notifications.models import Notification

    req = service.request_verification(user=student, kind="identity")
    streams.ensure_group("verif-test")
    service.decide(request=req, reviewer=admin, approve=True)
    relay.relay_pending_events()
    consumer.run(group="verif-test", consumer="w", block_ms=200, max_iterations=3)
    assert Notification.objects.filter(recipient=student, kind="verification_decided").exists()
