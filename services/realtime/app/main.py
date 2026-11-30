"""Bridgelyn realtime gateway — ASGI websocket satellite (ADR-014/021).

Clients connect to /ws?token=<access JWT>; the gateway consumes the event bus
and pushes live messages (e.g. new notifications) to the matching user's
socket(s). Scales on connections, isolated from the request-serving core.
"""
from __future__ import annotations

import asyncio
import logging

from fastapi import FastAPI, Query, WebSocket, WebSocketDisconnect

from .auth import user_id_from_token
from .bus import run_bus_consumer
from .config import get_settings
from .hub import ConnectionManager

logger = logging.getLogger(__name__)

app = FastAPI(title="Bridgelyn Realtime Gateway", version=get_settings().service_version)
hub = ConnectionManager()
app.state.hub = hub

# Close code for failed websocket auth (application range).
WS_AUTH_FAILED = 4401


@app.on_event("startup")
async def _startup() -> None:
    settings = get_settings()
    if settings.disable_bus:
        logger.info("realtime bus consumer disabled (test mode)")
        return
    app.state.bus_task = asyncio.create_task(run_bus_consumer(hub, settings))


@app.on_event("shutdown")
async def _shutdown() -> None:
    task = getattr(app.state, "bus_task", None)
    if task:
        task.cancel()


@app.get("/healthz")
def healthz() -> dict:
    s = get_settings()
    return {"status": "ok", "service": s.service_name, "version": s.service_version}


@app.get("/readyz")
def readyz() -> dict:
    return {
        "status": "ready",
        "connections": hub.connection_count,
        "users": hub.user_count,
        "bus_enabled": not get_settings().disable_bus,
    }


@app.websocket("/ws")
async def websocket_endpoint(websocket: WebSocket, token: str = Query(default="")) -> None:
    """Authenticated live channel for one user."""
    user_id = user_id_from_token(token)
    if user_id is None:
        await websocket.close(code=WS_AUTH_FAILED)
        return

    await hub.connect(user_id, websocket)
    try:
        await websocket.send_json({"type": "connected", "user_id": user_id})
        while True:
            # We don't expect client messages; this keeps the socket open and
            # detects disconnects.
            await websocket.receive_text()
    except WebSocketDisconnect:
        pass
    finally:
        await hub.disconnect(user_id, websocket)
