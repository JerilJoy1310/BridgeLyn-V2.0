"""Realtime gateway tests — hub fan-out + websocket auth + probes.

Bus is disabled (REALTIME_DISABLE_BUS) so no Redis is needed; the bus→ws path is
covered by exercising the hub directly.
"""
from __future__ import annotations

import os

import jwt
import pytest

os.environ.setdefault("REALTIME_DISABLE_BUS", "1")
os.environ.setdefault("REALTIME_JWT_SECRET", "test-secret")

from fastapi.testclient import TestClient  # noqa: E402

from app.config import get_settings  # noqa: E402
from app.hub import ConnectionManager  # noqa: E402
from app.main import app  # noqa: E402

client = TestClient(app)


def _token(user_id: str, secret: str = "test-secret") -> str:
    return jwt.encode({"user_id": user_id}, secret, algorithm="HS256")


# --- probes -----------------------------------------------------------------

def test_healthz():
    res = client.get("/healthz")
    assert res.status_code == 200
    assert res.json()["service"] == "bridgelyn-realtime"


def test_readyz_reports_bus_disabled_in_tests():
    assert client.get("/readyz").json()["bus_enabled"] is False


# --- websocket auth ---------------------------------------------------------

def test_ws_rejects_without_token():
    from starlette.websockets import WebSocketDisconnect

    with pytest.raises(WebSocketDisconnect) as exc:
        with client.websocket_connect("/ws"):
            pass
    assert exc.value.code == 4401


def test_ws_accepts_valid_token_and_greets():
    token = _token("user-123")
    with client.websocket_connect(f"/ws?token={token}") as ws:
        msg = ws.receive_json()
        assert msg == {"type": "connected", "user_id": "user-123"}


# --- hub fan-out ------------------------------------------------------------

class _FakeWS:
    def __init__(self) -> None:
        self.sent: list[dict] = []

    async def accept(self) -> None:  # noqa: D401
        pass

    async def send_json(self, data) -> None:
        self.sent.append(data)


@pytest.mark.asyncio
async def test_hub_sends_only_to_targeted_users():
    hub = ConnectionManager()
    a, b = _FakeWS(), _FakeWS()
    await hub.connect("u1", a)
    await hub.connect("u2", b)

    sent = await hub.send_to_users(["u1"], {"type": "notification"})
    assert sent == 1
    assert a.sent == [{"type": "notification"}]
    assert b.sent == []
    assert hub.connection_count == 2
    assert hub.user_count == 2


@pytest.mark.asyncio
async def test_hub_disconnect_removes_user():
    hub = ConnectionManager()
    ws = _FakeWS()
    await hub.connect("u1", ws)
    await hub.disconnect("u1", ws)
    assert hub.connection_count == 0
    assert hub.user_count == 0


def test_settings_load():
    assert get_settings().service_name == "bridgelyn-realtime"
