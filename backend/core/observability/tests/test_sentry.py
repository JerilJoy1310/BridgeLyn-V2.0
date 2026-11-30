"""Sentry init is a no-op without a DSN and initialises with one."""
from __future__ import annotations

import sys
import types

from core.observability import sentry


def test_init_sentry_noop_without_dsn():
    assert sentry.init_sentry(dsn="", environment="dev") is False


def test_init_sentry_initialises_with_dsn(monkeypatch):
    captured = {}

    fake_sdk = types.ModuleType("sentry_sdk")
    fake_sdk.init = lambda **kw: captured.update(kw)  # type: ignore[attr-defined]
    fake_integration = types.ModuleType("sentry_sdk.integrations.django")
    fake_integration.DjangoIntegration = lambda: "django-integration"  # type: ignore[attr-defined]

    monkeypatch.setitem(sys.modules, "sentry_sdk", fake_sdk)
    monkeypatch.setitem(sys.modules, "sentry_sdk.integrations.django", fake_integration)

    ok = sentry.init_sentry(
        dsn="https://k@o.ingest.sentry.io/1",
        environment="production",
        release="v1.2.3",
        traces_sample_rate=0.1,
    )

    assert ok is True
    assert captured["dsn"] == "https://k@o.ingest.sentry.io/1"
    assert captured["environment"] == "production"
    assert captured["release"] == "v1.2.3"
    assert captured["send_default_pii"] is False  # never ship PII
