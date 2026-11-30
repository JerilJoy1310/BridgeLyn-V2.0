"""Super Admin invite + accept flow tests."""
from __future__ import annotations

import pytest
from django.urls import reverse

from apps.accounts.models import SuperAdminInvite, UserRole
from apps.accounts.tests.factories import StudentUserFactory, SuperAdminUserFactory

pytestmark = pytest.mark.django_db


def test_super_admin_can_issue_invite(auth_client):
    admin = SuperAdminUserFactory()
    client = auth_client(admin)
    res = client.post(
        reverse("admin_panel:invite-issue"),
        {"email": "newadmin@bridgelyn.in"},
        format="json",
    )
    assert res.status_code == 201
    assert SuperAdminInvite.objects.filter(email="newadmin@bridgelyn.in").exists()


def test_student_cannot_issue_invite(auth_client):
    student = StudentUserFactory()
    client = auth_client(student)
    res = client.post(
        reverse("admin_panel:invite-issue"),
        {"email": "x@bridgelyn.in"},
        format="json",
    )
    assert res.status_code == 403


def test_invite_acceptance_creates_super_admin(api_client):
    invite = SuperAdminInvite.issue(email="incoming@bridgelyn.in")
    res = api_client.post(
        reverse("admin_panel:invite-accept"),
        {"token": invite.token, "full_name": "New Admin", "password": "very-strong-admin-2026"},
        format="json",
    )
    assert res.status_code == 201
    from django.contrib.auth import get_user_model

    user_model = get_user_model()
    new_admin = user_model.objects.get(email="incoming@bridgelyn.in")
    assert new_admin.role == UserRole.SUPER_ADMIN
    assert new_admin.is_staff is True
    assert new_admin.email_verified is True


def test_invite_acceptance_rejects_expired_token(api_client):
    invite = SuperAdminInvite.issue(email="late@bridgelyn.in")
    # Backdate creation past expiry
    from datetime import timedelta
    from django.utils import timezone

    invite.created_at = timezone.now() - timedelta(days=invite.EXPIRY_DAYS + 1)
    invite.save(update_fields=["created_at"])

    res = api_client.post(
        reverse("admin_panel:invite-accept"),
        {"token": invite.token, "full_name": "Late", "password": "very-strong-admin-2026"},
        format="json",
    )
    assert res.status_code == 400


def test_invite_acceptance_rejects_double_use(api_client):
    invite = SuperAdminInvite.issue(email="dup@bridgelyn.in")
    api_client.post(
        reverse("admin_panel:invite-accept"),
        {"token": invite.token, "full_name": "A", "password": "very-strong-admin-2026"},
        format="json",
    )
    res = api_client.post(
        reverse("admin_panel:invite-accept"),
        {"token": invite.token, "full_name": "B", "password": "very-strong-admin-2026-2"},
        format="json",
    )
    assert res.status_code == 400
