"""Sentry error tracking (ADR-016).

A no-op unless ``SENTRY_DSN`` is set, so dev and CI never ship events and no
account is required to run the app. Called once from the settings module after
config is loaded.

PII is scrubbed by default (``send_default_pii=False``) — request bodies,
cookies, and the ``Authorization`` header must never reach Sentry given the
auth-cookie posture from ADR-013.
"""
from __future__ import annotations

import logging

logger = logging.getLogger(__name__)


def init_sentry(
    *,
    dsn: str,
    environment: str,
    release: str | None = None,
    traces_sample_rate: float = 0.0,
) -> bool:
    """Initialise Sentry if a DSN is configured. Returns True if initialised.

    Import is lazy so the dependency is only touched when actually enabled.
    """
    if not dsn:
        return False

    try:
        import sentry_sdk
        from sentry_sdk.integrations.django import DjangoIntegration
    except ImportError:  # pragma: no cover - dependency declared in requirements
        logger.warning("SENTRY_DSN set but sentry-sdk is not installed; skipping")
        return False

    sentry_sdk.init(
        dsn=dsn,
        environment=environment,
        release=release,
        integrations=[DjangoIntegration()],
        traces_sample_rate=traces_sample_rate,
        send_default_pii=False,  # never ship cookies / auth headers / bodies
    )
    logger.info("Sentry initialised (environment=%s)", environment)
    return True
