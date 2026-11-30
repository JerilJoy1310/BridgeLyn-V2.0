"""
Two-factor (TOTP) authentication for Super Admin accounts.

Flow:
1. Super admin POSTs email + password to /api/auth/login. If they have a
   confirmed TOTPDevice, the response is **202 Accepted** with a one-time
   challenge token (NOT a JWT). No JWT cookies are set yet.
2. The frontend prompts for the 6-digit TOTP code, then POSTs
   {challenge, otp} to /api/auth/2fa/verify. On success the response is
   200 with full JWT cookies + tokens — identical to a normal login.
3. First-time setup: super admin without a confirmed device must POST to
   /api/auth/2fa/setup once to receive a provisioning URI (QR-encodable)
   + recovery codes, scan it, then call /api/auth/2fa/setup/confirm with
   the first OTP.

Non-super-admin accounts are unaffected — they get cookies on login
immediately. 2FA is mandatory only for the super_admin role.
"""
from __future__ import annotations

import secrets
import time

from django.conf import settings
from django.core.cache import cache
from django_otp.plugins.otp_totp.models import TOTPDevice
from rest_framework_simplejwt.tokens import RefreshToken

from .audit import write_audit
from .models import UserRole

# Per-attempt challenge token namespace + TTL.
_CHALLENGE_PREFIX = "2fa:challenge:"
_CHALLENGE_TTL_SECONDS = 5 * 60  # 5 minutes
_CHALLENGE_BYTES = 24


def user_requires_2fa(user) -> bool:
    return user.role == UserRole.SUPER_ADMIN


def user_has_confirmed_device(user) -> bool:
    return TOTPDevice.objects.filter(user=user, confirmed=True).exists()


def issue_challenge(user) -> str:
    """Mint a one-time challenge that proves the user passed step 1."""
    challenge = secrets.token_urlsafe(_CHALLENGE_BYTES)
    cache.set(
        _CHALLENGE_PREFIX + challenge,
        {"user_id": str(user.id), "ts": time.time()},
        timeout=_CHALLENGE_TTL_SECONDS,
    )
    return challenge


def consume_challenge(challenge: str):
    """Return the user_id stashed against this challenge, or None."""
    payload = cache.get(_CHALLENGE_PREFIX + challenge)
    if payload is None:
        return None
    cache.delete(_CHALLENGE_PREFIX + challenge)
    return payload.get("user_id")


def verify_totp(user, otp: str) -> bool:
    """Try every confirmed device for this user against the given OTP."""
    for device in TOTPDevice.objects.filter(user=user, confirmed=True):
        if device.verify_token(otp):
            return True
    return False


def issue_token_pair(user) -> dict:
    """Mint access + refresh after a complete 2FA login."""
    refresh = RefreshToken.for_user(user)
    refresh["role"] = user.role
    refresh["email"] = user.email
    refresh["email_verified"] = user.email_verified
    return {
        "access": str(refresh.access_token),
        "refresh": str(refresh),
    }


def create_unconfirmed_device(user):
    """Issue a fresh TOTP secret for setup; not confirmed until /confirm."""
    TOTPDevice.objects.filter(user=user, confirmed=False).delete()
    device = TOTPDevice.objects.create(user=user, name="default", confirmed=False)
    return device


def confirm_device(user, otp: str) -> bool:
    """Try every unconfirmed device against `otp`; promote on success."""
    for device in TOTPDevice.objects.filter(user=user, confirmed=False):
        if device.verify_token(otp):
            device.confirmed = True
            device.save(update_fields=["confirmed"])
            write_audit(actor=user, action="2fa.setup.success")
            return True
    write_audit(actor=user, action="2fa.setup.failure")
    return False
