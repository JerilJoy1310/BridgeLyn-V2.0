"""
Social OAuth helpers — Google and LinkedIn.

Both return a normalised ``OAuthIdentity`` dataclass so the view layer never
has to care which provider it came from.
"""
from __future__ import annotations

import logging
from dataclasses import dataclass

import requests
from django.conf import settings
from google.auth.transport import requests as google_requests
from google.oauth2 import id_token as google_id_token

logger = logging.getLogger(__name__)


class OAuthError(Exception):
    """Raised when a social auth flow fails — caught by the view → 400."""


@dataclass(frozen=True)
class OAuthIdentity:
    """Provider-agnostic identity returned by every OAuth helper."""

    provider: str
    provider_user_id: str
    email: str
    email_verified: bool
    full_name: str
    avatar_url: str = ""


# ----------------------------------------------------------------------------
# Google
# ----------------------------------------------------------------------------
def verify_google_id_token(token: str) -> OAuthIdentity:
    """
    Verify a Google ID token issued by Google Identity Services.

    Raises OAuthError on any failure. Returns a populated OAuthIdentity on
    success.
    """
    if not settings.GOOGLE_OAUTH_CLIENT_ID:
        raise OAuthError("Google OAuth is not configured on the server.")
    if not token:
        raise OAuthError("Missing Google ID token.")

    try:
        payload = google_id_token.verify_oauth2_token(
            token,
            google_requests.Request(),
            settings.GOOGLE_OAUTH_CLIENT_ID,
        )
    except ValueError as exc:
        logger.warning("Google ID token verification failed: %s", exc)
        raise OAuthError("Invalid Google credential.") from exc

    if payload.get("iss") not in ("https://accounts.google.com", "accounts.google.com"):
        raise OAuthError("Invalid Google issuer.")

    email = payload.get("email")
    if not email:
        raise OAuthError("Google account has no email address.")

    return OAuthIdentity(
        provider="google",
        provider_user_id=str(payload["sub"]),
        email=email.lower(),
        email_verified=bool(payload.get("email_verified", False)),
        full_name=payload.get("name", ""),
        avatar_url=payload.get("picture", ""),
    )


# ----------------------------------------------------------------------------
# LinkedIn (OpenID Connect "Sign In with LinkedIn")
# ----------------------------------------------------------------------------
_LINKEDIN_TOKEN_URL = "https://www.linkedin.com/oauth/v2/accessToken"
_LINKEDIN_USERINFO_URL = "https://api.linkedin.com/v2/userinfo"


def exchange_linkedin_code(*, code: str, redirect_uri: str) -> OAuthIdentity:
    """
    Exchange a LinkedIn OAuth authorisation code for an access token and
    fetch the OIDC userinfo profile.
    """
    if not settings.LINKEDIN_CLIENT_ID or not settings.LINKEDIN_CLIENT_SECRET:
        raise OAuthError("LinkedIn OAuth is not configured on the server.")
    if not code or not redirect_uri:
        raise OAuthError("Missing LinkedIn code or redirect URI.")

    try:
        token_response = requests.post(
            _LINKEDIN_TOKEN_URL,
            data={
                "grant_type": "authorization_code",
                "code": code,
                "redirect_uri": redirect_uri,
                "client_id": settings.LINKEDIN_CLIENT_ID,
                "client_secret": settings.LINKEDIN_CLIENT_SECRET,
            },
            headers={"Content-Type": "application/x-www-form-urlencoded"},
            timeout=10,
        )
    except requests.RequestException as exc:
        raise OAuthError("Could not reach LinkedIn token endpoint.") from exc

    if token_response.status_code != 200:
        logger.warning(
            "LinkedIn token exchange failed: %s %s",
            token_response.status_code,
            token_response.text[:300],
        )
        raise OAuthError("LinkedIn rejected the authorisation code.")

    access_token = token_response.json().get("access_token")
    if not access_token:
        raise OAuthError("LinkedIn token exchange returned no access token.")

    try:
        userinfo = requests.get(
            _LINKEDIN_USERINFO_URL,
            headers={"Authorization": f"Bearer {access_token}"},
            timeout=10,
        )
    except requests.RequestException as exc:
        raise OAuthError("Could not reach LinkedIn userinfo endpoint.") from exc

    if userinfo.status_code != 200:
        raise OAuthError("LinkedIn userinfo request failed.")
    profile = userinfo.json()

    email = profile.get("email")
    if not email:
        raise OAuthError("LinkedIn account has no email address.")

    full_name = (profile.get("name") or "").strip() or (
        f"{profile.get('given_name', '')} {profile.get('family_name', '')}".strip()
    )

    return OAuthIdentity(
        provider="linkedin",
        provider_user_id=str(profile["sub"]),
        email=email.lower(),
        email_verified=bool(profile.get("email_verified", True)),
        full_name=full_name,
        avatar_url=profile.get("picture", ""),
    )
