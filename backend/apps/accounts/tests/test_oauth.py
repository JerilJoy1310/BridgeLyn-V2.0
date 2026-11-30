"""Social OAuth flow tests — provider calls mocked."""
from __future__ import annotations

from unittest.mock import patch

import pytest
from django.test import override_settings
from django.urls import reverse

from apps.accounts.models import SocialIdentity, UserRole

from .factories import StudentUserFactory

pytestmark = pytest.mark.django_db


GOOGLE_ID_TOKEN_PAYLOAD = {
    "iss": "https://accounts.google.com",
    "sub": "google-subject-123",
    "email": "new-student@gmail.com",
    "email_verified": True,
    "name": "New Student",
    "picture": "https://example.com/avatar.png",
}


# ---------- Google ----------------------------------------------------------
@override_settings(GOOGLE_OAUTH_CLIENT_ID="fake-client-id")
def test_google_login_creates_new_user_as_student(api_client):
    with patch(
        "apps.accounts.oauth.google_id_token.verify_oauth2_token",
        return_value=GOOGLE_ID_TOKEN_PAYLOAD,
    ):
        res = api_client.post(
            reverse("accounts:google"),
            {"id_token": "anything"},
            format="json",
        )
    assert res.status_code == 200
    assert res.data["created"] is True
    assert res.data["user"]["email"] == "new-student@gmail.com"
    assert res.data["user"]["role"] == "student"
    assert SocialIdentity.objects.filter(provider="google").count() == 1


@override_settings(GOOGLE_OAUTH_CLIENT_ID="fake-client-id")
def test_google_login_returns_jwt_tokens(api_client):
    with patch(
        "apps.accounts.oauth.google_id_token.verify_oauth2_token",
        return_value=GOOGLE_ID_TOKEN_PAYLOAD,
    ):
        res = api_client.post(reverse("accounts:google"), {"id_token": "x"}, format="json")
    assert "access" in res.data and "refresh" in res.data


@override_settings(GOOGLE_OAUTH_CLIENT_ID="fake-client-id")
def test_google_login_links_to_existing_email_user(api_client):
    existing = StudentUserFactory(email="new-student@gmail.com")
    with patch(
        "apps.accounts.oauth.google_id_token.verify_oauth2_token",
        return_value=GOOGLE_ID_TOKEN_PAYLOAD,
    ):
        res = api_client.post(reverse("accounts:google"), {"id_token": "x"}, format="json")
    assert res.status_code == 200
    assert res.data["created"] is False
    assert res.data["user"]["id"] == str(existing.id)
    assert SocialIdentity.objects.filter(user=existing, provider="google").exists()


@override_settings(GOOGLE_OAUTH_CLIENT_ID="fake-client-id")
def test_google_login_second_time_reuses_link(api_client):
    with patch(
        "apps.accounts.oauth.google_id_token.verify_oauth2_token",
        return_value=GOOGLE_ID_TOKEN_PAYLOAD,
    ):
        api_client.post(reverse("accounts:google"), {"id_token": "x"}, format="json")
        res = api_client.post(reverse("accounts:google"), {"id_token": "x"}, format="json")
    assert res.status_code == 200
    assert res.data["created"] is False
    assert SocialIdentity.objects.filter(provider="google").count() == 1


@override_settings(GOOGLE_OAUTH_CLIENT_ID="fake-client-id")
def test_google_login_recruiter_role_honoured_for_new_user(api_client):
    with patch(
        "apps.accounts.oauth.google_id_token.verify_oauth2_token",
        return_value=GOOGLE_ID_TOKEN_PAYLOAD,
    ):
        res = api_client.post(
            reverse("accounts:google"),
            {"id_token": "x", "role": UserRole.RECRUITER},
            format="json",
        )
    assert res.data["user"]["role"] == "recruiter"


@override_settings(GOOGLE_OAUTH_CLIENT_ID="fake-client-id")
def test_google_login_rejects_invalid_token(api_client):
    with patch(
        "apps.accounts.oauth.google_id_token.verify_oauth2_token",
        side_effect=ValueError("bad token"),
    ):
        res = api_client.post(reverse("accounts:google"), {"id_token": "x"}, format="json")
    assert res.status_code == 400


@override_settings(GOOGLE_OAUTH_CLIENT_ID="")
def test_google_login_returns_400_when_unconfigured(api_client):
    res = api_client.post(reverse("accounts:google"), {"id_token": "x"}, format="json")
    assert res.status_code == 400


# ---------- LinkedIn --------------------------------------------------------
LINKEDIN_USERINFO = {
    "sub": "linkedin-subject-789",
    "email": "newmentor@example.com",
    "email_verified": True,
    "name": "New Mentor",
    "picture": "https://example.com/m.png",
}


class _StubResponse:
    def __init__(self, status_code: int, payload: dict, text: str = ""):
        self.status_code = status_code
        self._payload = payload
        self.text = text

    def json(self) -> dict:
        return self._payload


@override_settings(LINKEDIN_CLIENT_ID="lc", LINKEDIN_CLIENT_SECRET="ls")
def test_linkedin_login_creates_new_mentor_user(api_client):
    def fake_post(url, *args, **kwargs):
        return _StubResponse(200, {"access_token": "stub-access-token"})

    def fake_get(url, *args, **kwargs):
        return _StubResponse(200, LINKEDIN_USERINFO)

    with patch("apps.accounts.oauth.requests.post", side_effect=fake_post), patch(
        "apps.accounts.oauth.requests.get", side_effect=fake_get
    ):
        res = api_client.post(
            reverse("accounts:linkedin"),
            {
                "code": "auth-code",
                "redirect_uri": "http://localhost:5173/auth/linkedin/callback",
                "role": UserRole.MENTOR,
            },
            format="json",
        )
    assert res.status_code == 200
    assert res.data["user"]["email"] == "newmentor@example.com"
    assert res.data["user"]["role"] == "mentor"
    assert SocialIdentity.objects.filter(provider="linkedin").exists()


@override_settings(LINKEDIN_CLIENT_ID="lc", LINKEDIN_CLIENT_SECRET="ls")
def test_linkedin_login_handles_token_exchange_failure(api_client):
    def fake_post(*args, **kwargs):
        return _StubResponse(400, {}, text="invalid_grant")

    with patch("apps.accounts.oauth.requests.post", side_effect=fake_post):
        res = api_client.post(
            reverse("accounts:linkedin"),
            {
                "code": "bad",
                "redirect_uri": "http://localhost:5173/auth/linkedin/callback",
            },
            format="json",
        )
    assert res.status_code == 400


@override_settings(LINKEDIN_CLIENT_ID="", LINKEDIN_CLIENT_SECRET="")
def test_linkedin_login_returns_400_when_unconfigured(api_client):
    res = api_client.post(
        reverse("accounts:linkedin"),
        {"code": "x", "redirect_uri": "http://localhost:5173/cb"},
        format="json",
    )
    assert res.status_code == 400
