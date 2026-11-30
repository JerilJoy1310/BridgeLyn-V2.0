"""Contract tests for the AI satellite (mock mode — no provider key)."""
from __future__ import annotations

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_healthz_ok():
    res = client.get("/healthz")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert body["service"] == "bridgelyn-ai"


def test_readyz_reports_mock_mode():
    res = client.get("/readyz")
    assert res.status_code == 200
    assert res.json()["mock_mode"] is True  # no key in test env


def test_chat_returns_mocked_text():
    res = client.post(
        "/v1/chat",
        json={"system": "be helpful", "user": "say hi"},
    )
    assert res.status_code == 200
    body = res.json()
    assert body["mocked"] is True
    assert body["model_used"]
    assert "[mock]" in body["raw_text"]


def test_chat_validates_input():
    # empty user violates min_length -> 422
    res = client.post("/v1/chat", json={"system": "x", "user": ""})
    assert res.status_code == 422
