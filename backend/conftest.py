"""Top-level pytest fixtures shared across the test suite."""
from __future__ import annotations

import pytest
from rest_framework.test import APIClient


@pytest.fixture(autouse=True)
def _disable_rate_limit_and_lockout(settings):
    """
    Tests fire many requests rapidly from the same fake IP. Globally disable
    rate limiting and axes lockout so unrelated tests don't trip them.

    Tests that need to verify the limits work re-enable inside the test body
    via @override_settings.
    """
    settings.RATELIMIT_ENABLE = False
    settings.AXES_ENABLED = False


@pytest.fixture
def api_client() -> APIClient:
    # enforce_csrf_checks=False so the test client can POST without a CSRF
    # token. CSRF tests opt in by constructing their own APIClient with
    # enforce_csrf_checks=True.
    return APIClient(enforce_csrf_checks=False)


@pytest.fixture
def auth_client(api_client: APIClient):
    """Returns a function that authenticates the client for a given user."""

    def _authenticate(user):
        api_client.force_authenticate(user=user)
        return api_client

    return _authenticate
