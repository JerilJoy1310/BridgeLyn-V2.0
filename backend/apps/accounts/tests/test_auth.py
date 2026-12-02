"""Auth flow tests — registration, login, JWT, verification, role enforcement."""
from __future__ import annotations

import pytest
from django.urls import reverse

from apps.accounts.models import EmailVerificationToken

from .factories import (
    MentorUserFactory,
    RecruiterUserFactory,
    StudentUserFactory,
    SuperAdminUserFactory,
)

pytestmark = pytest.mark.django_db


# ---------- Registration ----------------------------------------------------
def test_student_registration_creates_unverified_user(api_client):
    payload = {
        "email": "newstudent@example.com",
        "full_name": "New Student",
        "password": "very-strong-pwd-2026",
    }
    res = api_client.post(reverse("accounts:register-student"), payload, format="json")
    assert res.status_code == 201
    assert res.data["user"]["role"] == "student"
    assert res.data["user"]["email_verified"] is False


def test_student_registration_rejects_weak_password(api_client):
    payload = {
        "email": "weakpass@example.com",
        "full_name": "Weak",
        "password": "12345",
    }
    res = api_client.post(reverse("accounts:register-student"), payload, format="json")
    assert res.status_code == 400


def test_student_registration_rejects_duplicate_email(api_client):
    StudentUserFactory(email="dup@example.com")
    res = api_client.post(
        reverse("accounts:register-student"),
        {"email": "dup@example.com", "full_name": "X", "password": "another-strong-pwd-2026"},
        format="json",
    )
    assert res.status_code == 400


# ---------- Login + JWT ----------------------------------------------------
def test_login_returns_tokens_with_embedded_role(api_client):
    user = StudentUserFactory(email="loginok@example.com")
    res = api_client.post(
        reverse("accounts:login"),
        {"email": user.email, "password": "test-password-2026"},
        format="json",
    )
    assert res.status_code == 200
    assert "access" in res.data and "refresh" in res.data
    assert res.data["user"]["role"] == "student"


def test_login_sets_httponly_jwt_cookies(api_client):
    user = StudentUserFactory(email="cookies@example.com")
    res = api_client.post(
        reverse("accounts:login"),
        {"email": user.email, "password": "test-password-2026"},
        format="json",
    )
    assert res.status_code == 200
    # Both cookies present
    assert "bridgelyn_access" in res.cookies
    assert "bridgelyn_refresh" in res.cookies
    # HttpOnly so XSS cannot read them
    assert res.cookies["bridgelyn_access"]["httponly"]
    assert res.cookies["bridgelyn_refresh"]["httponly"]
    # SameSite=Lax
    assert res.cookies["bridgelyn_access"]["samesite"] == "Lax"


def test_logout_clears_cookies(auth_client):
    user = StudentUserFactory()
    client = auth_client(user)
    res = client.post(reverse("accounts:logout"), format="json")
    assert res.status_code == 204
    # Cookies are blanked on logout (Set-Cookie with empty value + Max-Age=0)
    assert res.cookies["bridgelyn_access"].value == ""
    assert res.cookies["bridgelyn_refresh"].value == ""


def test_login_wrong_password_returns_401(api_client):
    user = StudentUserFactory(email="badpass@example.com")
    res = api_client.post(
        reverse("accounts:login"),
        {"email": user.email, "password": "wrong-pwd-2026"},
        format="json",
    )
    assert res.status_code == 401


# ---------- Email verification ---------------------------------------------
def test_verify_email_consumes_token(api_client):
    user = StudentUserFactory(email_verified=False)
    token = EmailVerificationToken.issue(user)
    res = api_client.post(
        reverse("accounts:verify-email"),
        {"token": token.token},
        format="json",
    )
    assert res.status_code == 200
    user.refresh_from_db()
    assert user.email_verified is True


def test_verify_email_rejects_invalid_token(api_client):
    res = api_client.post(
        reverse("accounts:verify-email"),
        {"token": "totally-fake-token"},
        format="json",
    )
    assert res.status_code == 400


def test_verify_email_rejects_already_consumed(api_client):
    user = StudentUserFactory(email_verified=False)
    token = EmailVerificationToken.issue(user)
    token.consume()
    res = api_client.post(
        reverse("accounts:verify-email"),
        {"token": token.token},
        format="json",
    )
    assert res.status_code == 400


# ---------- /me endpoint ---------------------------------------------------
def test_me_requires_authentication(api_client):
    res = api_client.get(reverse("accounts:me"))
    assert res.status_code == 401


def test_me_returns_current_user(api_client, auth_client):
    user = StudentUserFactory(email="me@example.com")
    client = auth_client(user)
    res = client.get(reverse("accounts:me"))
    assert res.status_code == 200
    assert res.data["email"] == "me@example.com"


# ---------- Role enforcement -----------------------------------------------
@pytest.mark.parametrize(
    "factory,expected_role",
    [
        (StudentUserFactory, "student"),
        (MentorUserFactory, "mentor"),
        (RecruiterUserFactory, "recruiter"),
        (SuperAdminUserFactory, "super_admin"),
    ],
)
def test_role_factories_produce_correct_roles(db, factory, expected_role):
    user = factory()
    assert user.role == expected_role


# ----- Language preference (ADR-029) -----------------------------------------


@pytest.mark.django_db
def test_me_patch_sets_language_but_not_email(api_client):
    from django.contrib.auth import get_user_model

    user = get_user_model().objects.create_user(
        email="lang@example.com", password="verylongpwd123", role="student"
    )
    api_client.force_authenticate(user=user)
    resp = api_client.patch("/api/auth/me/", {"language": "ml", "email": "new@example.com"}, format="json")
    assert resp.status_code == 200
    assert resp.json()["language"] == "ml"
    user.refresh_from_db()
    assert user.email == "lang@example.com"
    bad = api_client.patch("/api/auth/me/", {"language": "xx"}, format="json")
    assert bad.status_code == 400


def test_jo_answers_in_the_learners_language():
    from apps.jo_ai.prompts import jo_system

    assert "Hindi" in jo_system("hi")
    assert "Respond as plain text" in jo_system("ta", plain_text=True)
    assert "Write every human-readable sentence" not in jo_system("en")
