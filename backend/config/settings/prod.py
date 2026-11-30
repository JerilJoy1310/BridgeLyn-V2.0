"""Production settings."""
from core.observability.log import build_logging_config
from core.observability.sentry import init_sentry

from .base import *  # noqa: F401, F403

DEBUG = False

# ------------------------------------------------------------------------
# Observability (ADR-016) — structured JSON logs + Sentry error tracking
# ------------------------------------------------------------------------
LOGGING = build_logging_config(json=True, level=LOG_LEVEL)  # noqa: F405

init_sentry(
    dsn=SENTRY_DSN,  # noqa: F405
    environment=SENTRY_ENVIRONMENT,  # noqa: F405
    release=SENTRY_RELEASE,  # noqa: F405
    traces_sample_rate=SENTRY_TRACES_SAMPLE_RATE,  # noqa: F405
)

# ------------------------------------------------------------------------
# Transport-level security
# ------------------------------------------------------------------------
SECURE_PROXY_SSL_HEADER = ("HTTP_X_FORWARDED_PROTO", "https")
SECURE_SSL_REDIRECT = True
# Health/readiness probes are hit over plain HTTP from inside the network
# (Docker + compose healthchecks, LB/uptime probes) and would otherwise be
# 302-redirected to HTTPS and fail. Exempt them; real traffic still redirects.
SECURE_REDIRECT_EXEMPT = [r"^healthz$", r"^readyz$"]
SECURE_HSTS_SECONDS = 60 * 60 * 24 * 365
SECURE_HSTS_INCLUDE_SUBDOMAINS = True
SECURE_HSTS_PRELOAD = True
SECURE_CONTENT_TYPE_NOSNIFF = True
SECURE_REFERRER_POLICY = "strict-origin-when-cross-origin"
SECURE_CROSS_ORIGIN_OPENER_POLICY = "same-origin"
X_FRAME_OPTIONS = "DENY"

# ------------------------------------------------------------------------
# Cookies
# ------------------------------------------------------------------------
SESSION_COOKIE_SECURE = True
SESSION_COOKIE_HTTPONLY = True
SESSION_COOKIE_SAMESITE = "Lax"
CSRF_COOKIE_SECURE = True
CSRF_COOKIE_HTTPONLY = False  # frontend MUST read it to mirror in X-CSRFToken header
CSRF_COOKIE_SAMESITE = "Lax"
# CSRF token will be sent automatically by browser; frontend mirrors it on writes.

# ------------------------------------------------------------------------
# CORS — explicit allowlist via env
# ------------------------------------------------------------------------
CORS_ALLOW_ALL_ORIGINS = False
CORS_ALLOW_CREDENTIALS = True  # required so the SPA can send our auth cookies
CORS_ALLOW_HEADERS = [
    "accept",
    "authorization",
    "content-type",
    "user-agent",
    "x-csrftoken",
    "x-requested-with",
]

# ------------------------------------------------------------------------
# Content Security Policy — set via response headers (handled at LB / proxy
# or via django-csp if added later). For now we document the baseline policy.
#
# default-src 'self';
# script-src  'self';
# style-src   'self' 'unsafe-inline';
# img-src     'self' data: https:;
# connect-src 'self' https://api.bridgelyn.in;
# frame-ancestors 'none';
# form-action 'self';
# base-uri    'self';
# ------------------------------------------------------------------------

# ------------------------------------------------------------------------
# django-axes — keep rate-limit + lockout behaviour from base
# ------------------------------------------------------------------------
AXES_ENABLED = True
