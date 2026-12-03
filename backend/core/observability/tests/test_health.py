"""Liveness/readiness probe behaviour (ADR-016)."""
from __future__ import annotations

import pytest
from django.urls import reverse

from core.observability import health


def test_liveness_is_ok_without_db(client):
    resp = client.get(reverse("healthz"))
    assert resp.status_code == 200
    assert resp.json() == {"status": "ok", "service": "bridgelyn-api"}


@pytest.mark.django_db
def test_readiness_ok_when_all_deps_up(client, monkeypatch):
    # Force every dependency check to pass so the test does not depend on a
    # live Redis being reachable from the unit-test environment.
    monkeypatch.setattr(health, "_check_cache", lambda: (True, "ok"))
    monkeypatch.setattr(health, "_check_event_bus", lambda: (True, "ok"))

    resp = client.get(reverse("readyz"))
    assert resp.status_code == 200
    body = resp.json()
    assert body["status"] == "ready"
    assert body["checks"] == {"database": "ok", "cache": "ok", "event_bus": "ok"}


@pytest.mark.django_db
def test_readiness_503_when_event_bus_down(client, monkeypatch):
    monkeypatch.setattr(health, "_check_cache", lambda: (True, "ok"))
    monkeypatch.setattr(
        health, "_check_event_bus", lambda: (False, "Connection refused")
    )

    resp = client.get(reverse("readyz"))
    assert resp.status_code == 503
    body = resp.json()
    assert body["status"] == "not_ready"
    assert body["checks"]["event_bus"] == "Connection refused"
    assert body["checks"]["database"] == "ok"


def test_check_database_reports_failure(monkeypatch):
    class _BadConn:
        def cursor(self):
            raise RuntimeError("db gone")

    # connections["default"] -> a connection whose cursor() blows up.
    monkeypatch.setattr(health, "connections", {"default": _BadConn()})
    ok, detail = health._check_database()
    assert ok is False
    assert "db gone" in detail


class _FakeCache:
    def __init__(self, *, store=True, raise_on=None):
        self._store = store
        self._raise_on = raise_on
        self._data = {}

    def set(self, key, value, timeout=None):
        if self._raise_on == "set":
            raise ConnectionError("cache down")
        if self._store:
            self._data[key] = value

    def get(self, key):
        return self._data.get(key)


def test_check_cache_ok(monkeypatch):
    monkeypatch.setattr(health, "caches", {"default": _FakeCache()})
    assert health._check_cache() == (True, "ok")


def test_check_cache_readback_mismatch(monkeypatch):
    # set() is a no-op, so the readback misses → not ready.
    monkeypatch.setattr(health, "caches", {"default": _FakeCache(store=False)})
    ok, detail = health._check_cache()
    assert ok is False
    assert "readback" in detail


def test_check_cache_connection_error(monkeypatch):
    monkeypatch.setattr(health, "caches", {"default": _FakeCache(raise_on="set")})
    ok, detail = health._check_cache()
    assert ok is False
    assert "cache down" in detail


def test_check_event_bus_ok(monkeypatch):
    class _Pingable:
        def ping(self):
            return True

    monkeypatch.setattr(health.streams, "get_client", lambda: _Pingable())
    assert health._check_event_bus() == (True, "ok")


def test_check_event_bus_failure(monkeypatch):
    class _Dead:
        def ping(self):
            raise ConnectionError("bus unreachable")

    monkeypatch.setattr(health.streams, "get_client", lambda: _Dead())
    ok, detail = health._check_event_bus()
    assert ok is False
    assert "bus unreachable" in detail


@pytest.mark.django_db
def test_probes_answer_container_hosts_outside_allowed_hosts(client, monkeypatch, settings):
    """Docker probes use http://localhost:8000; production only allows the public domain."""
    settings.ALLOWED_HOSTS = ["api.bridgelyn.in"]
    monkeypatch.setattr(health, "_check_cache", lambda: (True, "ok"))
    monkeypatch.setattr(health, "_check_event_bus", lambda: (True, "ok"))

    assert client.get("/healthz", HTTP_HOST="localhost:8000").status_code == 200
    assert client.get("/readyz", HTTP_HOST="localhost:8000").status_code == 200
    # Everything else still requires an allowed host.
    assert client.get("/api/learn/certificates/NOPE/", HTTP_HOST="localhost:8000").status_code == 400
    assert client.post("/healthz", HTTP_HOST="localhost:8000").status_code == 400

