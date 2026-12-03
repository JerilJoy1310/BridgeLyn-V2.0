"""Liveness and readiness probes for the core API (ADR-016).

Mirrors the AI satellite's ``/healthz`` + ``/readyz`` so a load balancer or
orchestrator can treat every Bridgelyn service uniformly:

* **/healthz** — *liveness*. The process is up and can serve a request. Cheap,
  no dependency checks. A failing liveness probe means "restart me".
* **/readyz** — *readiness*. All hard dependencies (Postgres, cache Redis, event
  bus Redis) are reachable. Returns 503 when any is down so the balancer stops
  routing traffic to this instance without killing it — central to the
  "one app should not bring down the whole website" goal (ADR-014).

These endpoints are unauthenticated (probes run before auth) and must never
require the database to *answer* — only ``/readyz`` touches dependencies, and it
degrades to a 503 JSON body rather than a 500 stack trace.
"""
from __future__ import annotations

import logging

from django.core.cache import caches
from django.db import connections
from django.http import JsonResponse

from apps.events import streams

logger = logging.getLogger(__name__)

SERVICE_NAME = "bridgelyn-api"


def liveness(_request) -> JsonResponse:
    """Liveness probe — process is up. No dependency checks."""
    return JsonResponse({"status": "ok", "service": SERVICE_NAME})


def _check_database() -> tuple[bool, str]:
    try:
        connections["default"].cursor().execute("SELECT 1")
    except Exception as exc:  # noqa: BLE001 — any failure means "not ready"
        return False, str(exc)
    return True, "ok"


def _check_cache() -> tuple[bool, str]:
    try:
        caches["default"].set("healthz:ping", "1", timeout=5)
        if caches["default"].get("healthz:ping") != "1":
            return False, "cache readback mismatch"
    except Exception as exc:  # noqa: BLE001
        return False, str(exc)
    return True, "ok"


def _check_event_bus() -> tuple[bool, str]:
    try:
        streams.get_client().ping()
    except Exception as exc:  # noqa: BLE001
        return False, str(exc)
    return True, "ok"


def readiness(_request) -> JsonResponse:
    """Readiness probe — every hard dependency must be reachable.

    Returns 200 ``{"status": "ready", ...}`` when all checks pass, else 503
    ``{"status": "not_ready", "checks": {...}}`` naming the failing dependency.
    """
    checks = {
        "database": _check_database(),
        "cache": _check_cache(),
        "event_bus": _check_event_bus(),
    }
    healthy = all(ok for ok, _ in checks.values())
    body = {
        "status": "ready" if healthy else "not_ready",
        "service": SERVICE_NAME,
        "checks": {name: ("ok" if ok else detail) for name, (ok, detail) in checks.items()},
    }
    if not healthy:
        failing = [name for name, (ok, _) in checks.items() if not ok]
        logger.warning("Readiness check failed: %s", ", ".join(failing))
    return JsonResponse(body, status=200 if healthy else 503)


PROBES = {"/healthz": liveness, "/readyz": readiness}


class HealthProbeMiddleware:
    """Answer ``/healthz`` and ``/readyz`` before Django validates the Host header.

    Docker's healthcheck and the deploy gate probe the container as
    ``http://localhost:8000``, while production ``ALLOWED_HOSTS`` lists only the
    public domain. CommonMiddleware would reject those probes with a 400
    (DisallowedHost), so a working container was reported unhealthy and the
    deploy failed. The probes never read the Host header, so answering them
    first is safe; every other path still goes through host validation.
    """

    def __init__(self, get_response):
        self.get_response = get_response

    def __call__(self, request):
        probe = PROBES.get(request.path_info)
        if probe is not None and request.method in ("GET", "HEAD"):
            return probe(request)
        return self.get_response(request)

