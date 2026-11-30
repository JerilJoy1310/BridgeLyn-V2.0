"""
Phase 2.7 — Auth hardening tests: rate limiting, account lockout, 2FA flow.

Each test re-enables the feature it's verifying via override_settings
because conftest globally disables them so unrelated suites don't trip.
"""
from __future__ import annotations

import pytest
from django.core.cache import cache
from django.test import override_settings
from django.urls import reverse

from apps.accounts.models import UserRole
from apps.accounts.tests.factories import StudentUserFactory, SuperAdminUserFactory

pytestmark = pytest.mark.django_db


# ---------- Rate limiting --------------------------------------------------
@override_settings(RATELIMIT_ENABLE=True)
def test_login_rate_limit_blocks_after_5(api_client):
    cache.clear()
    user = StudentUserFactory(email="ratelimit@example.com")
    payload = {"email": user.email, "password": "wrong"}
    # First 5 attempts return 401; 6th returns 403 (Forbidden from ratelimit)
    statuses = []
    for _ in range(6):
        res = api_client.post(reverse("accounts:login"), payload, format="json")
        statuses.append(res.status_code)
    assert statuses[-1] == 403
    assert all(s in (401, 403) for s in statuses)


@override_settings(RATELIMIT_ENABLE=True)
def test_register_rate_limit_blocks_after_5(api_client):
    cache.clear()
    payloads = [
        {"email": f"reg{i}@example.com", "full_name": "X", "password": "pwd-2026-very-long"}
        for i in range(6)
    ]
    statuses = []
    for p in payloads:
        res = api_client.post(reverse("accounts:register-student"), p, format="json")
        statuses.append(res.status_code)
    assert statuses[-1] == 403


# ---------- 2FA -------------------------------------------------------------
def test_super_admin_without_device_logs_in_normally(api_client):
    admin = SuperAdminUserFactory(email="adminno2fa@bridgelyn.in")
    res = api_client.post(
        reverse("accounts:login"),
        {"email": admin.email, "password": "test-password-2026", "portal": "admin"},
        format="json",
    )
    assert res.status_code == 200
    assert res.data.get("must_setup_2fa") is True
    assert "bridgelyn_access" in res.cookies


def test_super_admin_with_device_gets_202_challenge(api_client):
    from django_otp.plugins.otp_totp.models import TOTPDevice

    admin = SuperAdminUserFactory(email="admin2fa@bridgelyn.in")
    TOTPDevice.objects.create(user=admin, name="default", confirmed=True)

    res = api_client.post(
        reverse("accounts:login"),
        {"email": admin.email, "password": "test-password-2026", "portal": "admin"},
        format="json",
    )
    assert res.status_code == 202
    assert "challenge" in res.data
    assert res.data["step"] == "totp"
    # No JWT cookies set yet
    assert "bridgelyn_access" not in res.cookies


def test_2fa_verify_accepts_correct_otp(api_client):
    from django_otp.oath import totp
    from django_otp.plugins.otp_totp.models import TOTPDevice

    admin = SuperAdminUserFactory(email="admin2faok@bridgelyn.in")
    device = TOTPDevice.objects.create(user=admin, name="default", confirmed=True)

    # Step 1: login → 202 + challenge
    res = api_client.post(
        reverse("accounts:login"),
        {"email": admin.email, "password": "test-password-2026", "portal": "admin"},
        format="json",
    )
    assert res.status_code == 202
    challenge = res.data["challenge"]

    # Step 2: produce a valid OTP for this device's secret
    otp = totp(device.bin_key, device.step, t0=device.t0, digits=device.digits)
    otp_str = f"{otp:0{device.digits}d}"

    res2 = api_client.post(
        reverse("accounts:2fa-verify"),
        {"challenge": challenge, "otp": otp_str},
        format="json",
    )
    assert res2.status_code == 200
    assert "bridgelyn_access" in res2.cookies
    assert res2.data["user"]["email"] == admin.email


def test_2fa_verify_rejects_invalid_otp(api_client):
    from django_otp.plugins.otp_totp.models import TOTPDevice

    admin = SuperAdminUserFactory(email="admin2fabad@bridgelyn.in")
    TOTPDevice.objects.create(user=admin, name="default", confirmed=True)

    res = api_client.post(
        reverse("accounts:login"),
        {"email": admin.email, "password": "test-password-2026", "portal": "admin"},
        format="json",
    )
    challenge = res.data["challenge"]

    res2 = api_client.post(
        reverse("accounts:2fa-verify"),
        {"challenge": challenge, "otp": "000000"},
        format="json",
    )
    assert res2.status_code == 400


def test_2fa_verify_rejects_expired_or_unknown_challenge(api_client):
    res = api_client.post(
        reverse("accounts:2fa-verify"),
        {"challenge": "totally-fake", "otp": "000000"},
        format="json",
    )
    assert res.status_code == 400


def test_2fa_setup_endpoint_requires_super_admin(auth_client):
    student = StudentUserFactory()
    client = auth_client(student)
    res = client.post(reverse("accounts:2fa-setup"), format="json")
    assert res.status_code == 400


def test_2fa_setup_returns_provisioning_url(auth_client):
    admin = SuperAdminUserFactory()
    client = auth_client(admin)
    res = client.post(reverse("accounts:2fa-setup"), format="json")
    assert res.status_code == 200
    assert "config_url" in res.data
    assert res.data["config_url"].startswith("otpauth://")


# ---------- Refresh via cookie ---------------------------------------------
def test_refresh_reads_from_cookie(api_client):
    user = StudentUserFactory(email="refreshcookie@example.com")
    login_res = api_client.post(
        reverse("accounts:login"),
        {"email": user.email, "password": "test-password-2026"},
        format="json",
    )
    assert login_res.status_code == 200

    # Hit refresh with NO body — the cookie should be enough.
    refresh_res = api_client.post(reverse("accounts:refresh"), {}, format="json")
    assert refresh_res.status_code == 200
    assert "access" in refresh_res.data
    assert "bridgelyn_access" in refresh_res.cookies


# ---------- Cookie auth lets us reach /me without Bearer -------------------
def test_me_works_with_cookie_only(api_client):
    user = StudentUserFactory(email="cookieonly@example.com")
    api_client.post(
        reverse("accounts:login"),
        {"email": user.email, "password": "test-password-2026"},
        format="json",
    )
    # No Authorization header set — only the cookie from the prior response
    res = api_client.get(reverse("accounts:me"))
    assert res.status_code == 200
    assert res.data["email"] == user.email


# ---------- Audit log writes -----------------------------------------------
def test_login_writes_audit_success(api_client):
    from apps.admin_panel.models import AdminAuditLog

    user = StudentUserFactory(email="audit@example.com")
    AdminAuditLog.objects.all().delete()
    api_client.post(
        reverse("accounts:login"),
        {"email": user.email, "password": "test-password-2026"},
        format="json",
    )
    assert AdminAuditLog.objects.filter(action="login.success", actor=user).exists()


def test_failed_login_writes_audit_failure(api_client):
    from apps.admin_panel.models import AdminAuditLog

    user = StudentUserFactory(email="auditfail@example.com")
    AdminAuditLog.objects.all().delete()
    api_client.post(
        reverse("accounts:login"),
        {"email": user.email, "password": "wrong-password"},
        format="json",
    )
    assert AdminAuditLog.objects.filter(action="login.failure").exists()
