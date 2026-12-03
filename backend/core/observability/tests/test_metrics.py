"""Prometheus /metrics endpoint + middleware-ordering sanity (ADR-018)."""
from __future__ import annotations

import pytest
from django.conf import settings


def test_metrics_endpoint_returns_prometheus_exposition(client):
    resp = client.get("/metrics")
    assert resp.status_code == 200
    body = resp.content.decode()
    # Prometheus exposition format always carries HELP/TYPE comment lines.
    assert "# HELP" in body
    assert "# TYPE" in body


@pytest.mark.django_db
def test_request_metrics_are_recorded(client):
    # Hitting an endpoint should increment django-prometheus request counters.
    client.get("/healthz")
    body = client.get("/metrics").content.decode()
    assert "django_http_requests_total_by_method_total" in body


def test_prometheus_middleware_brackets_the_stack():
    # Before must be first after the health probes (which answer before host
    # validation), After must be last, with axes still inside the bracket (so
    # lockout — covered by test_security.py — keeps working).
    mw = settings.MIDDLEWARE
    assert mw[0] == "core.observability.health.HealthProbeMiddleware"
    assert mw[1] == "django_prometheus.middleware.PrometheusBeforeMiddleware"
    assert mw[-1] == "django_prometheus.middleware.PrometheusAfterMiddleware"
    assert "axes.middleware.AxesMiddleware" in mw
    assert mw.index("axes.middleware.AxesMiddleware") < len(mw) - 1
