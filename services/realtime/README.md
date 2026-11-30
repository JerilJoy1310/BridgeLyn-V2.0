# Bridgelyn Realtime Gateway

ASGI websocket satellite (ADR-014/021). Pushes live events (e.g. new
notifications) to connected users by consuming the shared Redis Streams event bus
(ADR-015). Scales on **connections**, isolated from the request-serving core.

## How it works

```
core (Django) ──emits──▶ Redis Stream (bridgelyn:events)
                                 │  notification.requested
                                 ▼
                       realtime gateway (this) ──ws push──▶ browser
```

- Clients connect to `ws://<host>/ws?token=<access JWT>`.
- The token is the core's SimpleJWT **access token**; the gateway verifies it with
  the shared `REALTIME_JWT_SECRET` (must equal the core `SECRET_KEY`) and extracts
  `user_id`.
- A background consumer reads `notification.requested` off the bus and forwards a
  compact `{type:"notification", kind, event_id}` message to that user's live
  socket(s).
- Frontend falls back to polling (the notification bell) if the socket is
  unavailable — so realtime is an enhancement, never a hard dependency.

## Run

```bash
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env   # set REALTIME_JWT_SECRET to the core SECRET_KEY
uvicorn app.main:app --port 8200
```

Probes: `GET /healthz`, `GET /readyz` (reports live connection + user counts).

## Tests

```bash
source .venv/bin/activate && pytest
```

Tests run with `REALTIME_DISABLE_BUS=1` (no Redis needed); the bus→ws path is
covered by exercising the connection hub directly.

## Scaling note

The connection hub is **in-memory per process**, so a single instance is the unit
of fan-out. To run multiple gateway instances, add a shared fan-out between them
(e.g. Redis pub/sub keyed by user) so an event delivered to instance A reaches a
user connected to instance B. Single-instance is sufficient at current scale.
