# Bridgelyn AI Service (satellite)

FastAPI satellite that owns LLM calls for Jo, ATS, recruiter screening, and
(later) media/newsroom. Extracted from the core Django API per **ADR-014**
(core monolith + 4 satellites) so AI latency/cost/outages are isolated.

The core API calls `POST /v1/chat` with a circuit breaker and an in-process
fallback — if this service is down, AI features degrade to mock mode instead
of failing the platform.

## Endpoints

| Method | Path | Purpose |
|---|---|---|
| GET | `/healthz` | Liveness (process up) |
| GET | `/readyz` | Readiness + whether a provider key is configured (`mock_mode`) |
| POST | `/v1/chat` | Schema-agnostic chat completion → `{raw_text, model_used, mocked}` |

JSON extraction and Pydantic-schema validation stay in the **caller** (core),
keeping this boundary a thin text transport.

## Run locally

```bash
cd services/ai
python -m venv .venv && source .venv/bin/activate
pip install -r requirements.txt
cp .env.example .env          # leave keys empty for mock mode
uvicorn app.main:app --reload --port 8100
# http://localhost:8100/healthz
```

Point the core API at it by setting `AI_SERVICE_URL=http://localhost:8100`
in the root `.env` (unset = in-process behaviour, unchanged).

## Test

```bash
cd services/ai && source .venv/bin/activate
pytest
```

## Mock mode

With no provider key for the chosen model's provider, `/v1/chat` returns a
deterministic `[mock]` response (`mocked: true`). Set `GEMINI_API_KEY` (or the
relevant provider key) to go live — no code change.

## Deploy

Containerised (`Dockerfile`, port 8100, `/healthz` healthcheck). Independently
scalable; run multiple replicas behind the gateway.
