"""
Cookie-aware JWT authentication for Bridgelyn.

Reads the access token from an HttpOnly cookie first (browser clients) and
falls back to the standard `Authorization: Bearer ...` header for
non-browser clients (mobile apps, Swagger playground, server-to-server).

The cookie route is preferred — it is HttpOnly + Secure + SameSite=Lax so
XSS cannot read the token. CSRF protection is layered on top via Django's
CsrfViewMiddleware + an `X-CSRFToken` header on mutating requests.
"""
from __future__ import annotations

from django.conf import settings
from rest_framework_simplejwt.authentication import JWTAuthentication


# Public so views + tests can reference the names symbolically.
ACCESS_COOKIE_NAME = "bridgelyn_access"
REFRESH_COOKIE_NAME = "bridgelyn_refresh"


class CookieJWTAuthentication(JWTAuthentication):
    """Look up the JWT from a cookie first, then the Authorization header."""

    def authenticate(self, request):
        # 1. Cookie path (browser SPA)
        raw_token = request.COOKIES.get(ACCESS_COOKIE_NAME)
        if raw_token:
            validated = self.get_validated_token(raw_token)
            return self.get_user(validated), validated

        # 2. Authorization header fallback (mobile apps, Swagger, etc.)
        header = self.get_header(request)
        if header is None:
            return None
        raw_token = self.get_raw_token(header)
        if raw_token is None:
            return None
        validated = self.get_validated_token(raw_token)
        return self.get_user(validated), validated


# ----------------------------------------------------------------------------
# Cookie helpers — single place to encode the security flags.
# ----------------------------------------------------------------------------
def _cookie_flags() -> dict:
    """Common cookie attributes — secure in prod, lax everywhere."""
    flags = {
        "httponly": True,
        "secure": not settings.DEBUG,
        "samesite": "Lax",
        "path": "/",
    }
    # Cross-subdomain sharing: when the SPA (apex) and API (api.<domain>) are on
    # different subdomains, set AUTH_COOKIE_DOMAIN=".<domain>" so the cookie is
    # sent to the API subdomain. Default None = host-only (dev unchanged).
    domain = getattr(settings, "AUTH_COOKIE_DOMAIN", None)
    if domain:
        flags["domain"] = domain
    return flags


def set_jwt_cookies(response, *, access: str, refresh: str | None = None):
    """Attach access (+ optional refresh) JWT cookies to `response`."""
    access_max_age = int(settings.SIMPLE_JWT["ACCESS_TOKEN_LIFETIME"].total_seconds())
    refresh_max_age = int(settings.SIMPLE_JWT["REFRESH_TOKEN_LIFETIME"].total_seconds())

    response.set_cookie(
        ACCESS_COOKIE_NAME,
        access,
        max_age=access_max_age,
        **_cookie_flags(),
    )
    if refresh is not None:
        response.set_cookie(
            REFRESH_COOKIE_NAME,
            refresh,
            max_age=refresh_max_age,
            **_cookie_flags(),
        )
    return response


def clear_jwt_cookies(response):
    """Delete the JWT cookies (used by logout)."""
    domain = getattr(settings, "AUTH_COOKIE_DOMAIN", None)
    response.delete_cookie(ACCESS_COOKIE_NAME, path="/", domain=domain)
    response.delete_cookie(REFRESH_COOKIE_NAME, path="/", domain=domain)
    return response
