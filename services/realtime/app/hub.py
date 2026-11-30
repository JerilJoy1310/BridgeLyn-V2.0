"""In-memory connection hub: user_id -> live websocket connections.

One process holds its own connections. Horizontal scaling later needs a shared
fan-out (e.g. Redis pub/sub between gateway instances) — documented in the README;
single-instance is sufficient at current scale (ADR-014/021).
"""
from __future__ import annotations

import asyncio
from collections import defaultdict
from typing import Any, Protocol


class WSLike(Protocol):
    async def accept(self) -> None: ...
    async def send_json(self, data: Any) -> None: ...


class ConnectionManager:
    def __init__(self) -> None:
        self._conns: dict[str, set[WSLike]] = defaultdict(set)
        self._lock = asyncio.Lock()

    async def connect(self, user_id: str, ws: WSLike) -> None:
        await ws.accept()
        async with self._lock:
            self._conns[user_id].add(ws)

    async def disconnect(self, user_id: str, ws: WSLike) -> None:
        async with self._lock:
            self._conns.get(user_id, set()).discard(ws)
            if not self._conns.get(user_id):
                self._conns.pop(user_id, None)

    async def send_to_users(self, user_ids: list[str], message: dict) -> int:
        """Push a message to every live connection for the given users. Returns sends."""
        sent = 0
        for user_id in user_ids:
            for ws in list(self._conns.get(str(user_id), set())):
                try:
                    await ws.send_json(message)
                    sent += 1
                except Exception:  # noqa: BLE001 — drop broken sockets silently
                    await self.disconnect(str(user_id), ws)
        return sent

    @property
    def connection_count(self) -> int:
        return sum(len(s) for s in self._conns.values())

    @property
    def user_count(self) -> int:
        return len(self._conns)
