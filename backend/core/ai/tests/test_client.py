"""Tests for the AI satellite client seam: circuit breaker, remote call,
and graceful in-process fallback. (ADR-014)"""
from __future__ import annotations

import httpx
import pytest
from pydantic import BaseModel

from core.ai import client as ai_client
from core.ai import complete_structured, complete_text
from core.ai.client import CircuitBreaker, RemoteAIError, remote_chat


class _Payload(BaseModel):
    target_role: str
    items: list[str]


def _mock_factory() -> _Payload:
    return _Payload(target_role="SDE", items=["mock"])


class _FakeResp:
    def __init__(self, data: dict, status: int = 200) -> None:
        self._data = data
        self.status_code = status

    def raise_for_status(self) -> None:
        if self.status_code >= 400:
            raise httpx.HTTPError(f"status {self.status_code}")

    def json(self) -> dict:
        return self._data


@pytest.fixture(autouse=True)
def _reset_breaker():
    """Each test starts with a closed breaker."""
    ai_client._breaker.record_success()
    yield
    ai_client._breaker.record_success()


# --- CircuitBreaker unit behaviour -----------------------------------------

def test_breaker_opens_after_threshold():
    cb = CircuitBreaker(failure_threshold=2, reset_seconds=100)
    assert cb.allows()
    cb.record_failure()
    assert cb.allows()  # 1 failure < threshold
    cb.record_failure()
    assert not cb.allows()  # opened


def test_breaker_recovers_on_success():
    cb = CircuitBreaker(failure_threshold=1, reset_seconds=100)
    cb.record_failure()
    assert not cb.allows()
    cb.record_success()
    assert cb.allows()


def test_breaker_half_opens_after_cooldown(monkeypatch):
    clock = {"now": 1000.0}
    monkeypatch.setattr(ai_client.time, "monotonic", lambda: clock["now"])
    cb = CircuitBreaker(failure_threshold=1, reset_seconds=30)
    cb.record_failure()
    assert not cb.allows()
    clock["now"] += 31
    assert cb.allows()  # cooldown elapsed -> trial allowed


# --- remote_chat ------------------------------------------------------------

def test_remote_chat_success(settings, monkeypatch):
    settings.AI_SERVICE_URL = "http://ai.test"
    captured = {}

    def fake_post(url, json=None, timeout=None):
        captured["url"] = url
        captured["json"] = json
        return _FakeResp({"raw_text": "hi", "model_used": "m", "mocked": False})

    monkeypatch.setattr(ai_client.httpx, "post", fake_post)
    raw, model, mocked = remote_chat(
        system="s", user="u", model=None, temperature=0.4, max_tokens=10
    )
    assert (raw, model, mocked) == ("hi", "m", False)
    assert captured["url"] == "http://ai.test/v1/chat"


def test_remote_chat_failure_raises(settings, monkeypatch):
    settings.AI_SERVICE_URL = "http://ai.test"

    def fake_post(url, json=None, timeout=None):
        raise httpx.ConnectError("boom")

    monkeypatch.setattr(ai_client.httpx, "post", fake_post)
    with pytest.raises(RemoteAIError):
        remote_chat(system="s", user="u", model=None, temperature=0.4, max_tokens=10)


def test_remote_chat_unconfigured_raises(settings):
    settings.AI_SERVICE_URL = ""
    with pytest.raises(RemoteAIError):
        remote_chat(system="s", user="u", model=None, temperature=0.4, max_tokens=10)


# --- integration through the public API ------------------------------------

def test_complete_structured_uses_remote(settings, monkeypatch):
    settings.AI_SERVICE_URL = "http://ai.test"

    def fake_post(url, json=None, timeout=None):
        return _FakeResp(
            {
                "raw_text": '{"target_role":"SDE","items":["x"]}',
                "model_used": "remote-m",
                "mocked": False,
            }
        )

    monkeypatch.setattr(ai_client.httpx, "post", fake_post)
    inst, resp = complete_structured(
        schema=_Payload, system="s", user="u", mock_factory=_mock_factory
    )
    assert resp.mocked is False
    assert resp.model_used == "remote-m"
    assert inst.items == ["x"]


def test_complete_structured_falls_back_to_mock_when_remote_down(settings, monkeypatch):
    settings.AI_SERVICE_URL = "http://ai.test"

    def fake_post(url, json=None, timeout=None):
        raise httpx.ConnectError("down")

    monkeypatch.setattr(ai_client.httpx, "post", fake_post)
    inst, resp = complete_structured(
        schema=_Payload, system="s", user="u", mock_factory=_mock_factory
    )
    # remote down + no local provider key -> deterministic mock
    assert resp.mocked is True
    assert inst.items == ["mock"]


def test_complete_text_falls_back_to_mock_when_remote_down(settings, monkeypatch):
    settings.AI_SERVICE_URL = "http://ai.test"

    def fake_post(url, json=None, timeout=None):
        raise httpx.ConnectError("down")

    monkeypatch.setattr(ai_client.httpx, "post", fake_post)
    resp = complete_text(system="s", user="u", mock_response="canned")
    assert resp.mocked is True
    assert resp.raw_text == "canned"
