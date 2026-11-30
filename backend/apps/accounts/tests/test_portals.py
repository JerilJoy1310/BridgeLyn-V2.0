"""Sign-in portals: one identity, four doors (student, mentor, recruiter, admin)."""
from __future__ import annotations

from unittest.mock import patch

import pytest
from django.test import override_settings
from django.urls import reverse

from apps.accounts.models import SocialIdentity

from .factories import (
    DEFAULT_TEST_PASSWORD,
    MentorUserFactory,
    RecruiterUserFactory,
    StudentUserFactory,
    SuperAdminUserFactory,
)

pytestmark = pytest.mark.django_db


def _login(client, user, portal=None):
    payload = {"email": user.email, "password": DEFAULT_TEST_PASSWORD}
    if portal is not None:
        payload["portal"] = portal
    return client.post(reverse("accounts:login"), payload, format="json")


@pytest.mark.parametrize(
    ("factory", "portal"),
    [
        (StudentUserFactory, "student"),
        (MentorUserFactory, "mentor"),
        (RecruiterUserFactory, "recruiter"),
    ],
)
def test_each_role_signs_in_through_its_own_portal(api_client, factory, portal):
    res = _login(api_client, factory(), portal)
    assert res.status_code == 200
    assert "bridgelyn_access" in res.cookies


@pytest.mark.parametrize(
    ("factory", "portal", "expected"),
    [
        (StudentUserFactory, "recruiter", "student"),
        (MentorUserFactory, "student", "mentor"),
        (RecruiterUserFactory, "mentor", "recruiter"),
        (StudentUserFactory, "admin", "student"),
    ],
)
def test_wrong_portal_is_refused_without_tokens(api_client, factory, portal, expected):
    res = _login(api_client, factory(), portal)
    assert res.status_code == 403
    assert res.data["code"] == "wrong_portal"
    assert res.data["portal"] == expected
    assert "access" not in res.data
    assert "bridgelyn_access" not in res.cookies


def test_portal_is_optional_for_public_roles(api_client):
    res = _login(api_client, StudentUserFactory())
    assert res.status_code == 200


def test_admins_can_only_use_the_admin_portal(api_client):
    admin = SuperAdminUserFactory(email="portal-admin@bridgelyn.in")
    for portal in (None, "student", "mentor", "recruiter"):
        res = _login(api_client, admin, portal)
        assert res.status_code == 403, portal
        assert res.data["portal"] == "admin"
        assert "bridgelyn_access" not in res.cookies
    res = _login(api_client, admin, "admin")
    assert res.status_code == 200
    assert res.data.get("must_setup_2fa") is True


def test_unknown_portal_is_a_bad_request(api_client):
    res = _login(api_client, StudentUserFactory(), "teacher")
    assert res.status_code == 400


def test_wrong_password_still_401_whatever_the_portal(api_client):
    user = StudentUserFactory()
    res = api_client.post(
        reverse("accounts:login"),
        {"email": user.email, "password": "nope-nope-2026", "portal": "recruiter"},
        format="json",
    )
    assert res.status_code == 401


# ---------- Social sign-in hardening ----------------------------------------
GOOGLE = "apps.accounts.oauth.google_id_token.verify_oauth2_token"


def _google_payload(email, verified=True):
    return {
        "iss": "https://accounts.google.com",
        "sub": f"sub-{email}",
        "email": email,
        "email_verified": verified,
        "name": "Someone",
        "picture": "",
    }


@override_settings(GOOGLE_OAUTH_CLIENT_ID="fake-client-id")
def test_google_cannot_sign_in_a_super_admin(api_client):
    admin = SuperAdminUserFactory(email="boss@bridgelyn.in")
    with patch(GOOGLE, return_value=_google_payload(admin.email)):
        res = api_client.post(reverse("accounts:google"), {"id_token": "x"}, format="json")
    assert res.status_code == 403
    assert res.data["portal"] == "admin"
    assert not SocialIdentity.objects.filter(user=admin).exists()
    assert "bridgelyn_access" not in res.cookies


@override_settings(GOOGLE_OAUTH_CLIENT_ID="fake-client-id")
def test_google_does_not_link_an_unverified_email_to_an_existing_account(api_client):
    existing = StudentUserFactory(email="taken@example.com")
    with patch(GOOGLE, return_value=_google_payload(existing.email, verified=False)):
        res = api_client.post(reverse("accounts:google"), {"id_token": "x"}, format="json")
    assert res.status_code == 409
    assert res.data["code"] == "email_unverified"
    assert not SocialIdentity.objects.filter(user=existing).exists()
