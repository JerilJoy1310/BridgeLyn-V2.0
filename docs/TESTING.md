# Bridgelyn — Testing

Tests run on **every push and PR**, and **gate every deployment** — `deploy.yml`
calls `ci.yml` as a required job, so no image is built or shipped unless the full
suite passes. Coverage is gated at **≥80%** (currently ~92%).

## Suites at a glance

| Suite | Framework | Where | Count | How CI runs it |
|---|---|---|---|---|
| Backend (Django/DRF) | pytest + pytest-django | `backend/apps/**/tests/`, `backend/core/**` | 285 | `ci.yml → backend` job (Postgres + Redis services) |
| AI satellite | pytest | `services/ai/` | 4 | `ci.yml → ai-service` job |
| Realtime gateway | pytest | `services/realtime/` | 7 | (run locally; add to CI when load-bearing) |
| Frontend (React/TS) | Vitest + Testing Library | `frontend/src/modules/**/tests/` | 29 | `ci.yml → frontend` job (lint + test + build) |

Total: **325 automated tests**. Backend integration tests exercise the real DRF
API (auth, mentorship booking, jobs/applications, reviews, gamification,
notifications, discovery, assessments, support, etc.) against a real Postgres —
they are the primary "are the flows working" guarantee.

## Run locally

Bring up Postgres + Redis first (backend tests need real Postgres — FTS/`discovery`):

```bash
cd infra/docker && docker compose --env-file ../../.env up -d postgres redis
```

**Backend** (with the coverage gate, exactly as CI runs it):

```bash
cd backend && source .venv/bin/activate
pytest --cov=apps --cov=core --cov-report=term-missing --cov-fail-under=80
```

**Frontend** (lint incl. module boundaries, unit tests, build):

```bash
cd frontend
npm run lint
npm test
npm run build
```

**Satellites:**

```bash
cd services/ai && .venv/bin/pytest
cd services/realtime && .venv/bin/pytest
```

## Conventions

- **Backend:** pytest-django, `factory_boy`-style fixtures, `@pytest.mark.django_db`,
  AAA structure. Each Django app keeps tests under `apps/<app>/tests/`. New
  feature → real test for it (not just a smoke test).
- **Frontend:** every module has at least an `exports.test` smoke test verifying
  its public API barrel; feature logic gets behavior-focused Testing Library
  tests. Module-boundary violations fail `npm run lint`.
- **Coverage targets:** models 90%+, services 90%+, serializers 85%+, views 80%+,
  overall ≥80% (CI-enforced).

## CI / CD gating

- `ci.yml` — triggers on `pull_request` (PR feedback) and `workflow_call`.
- `deploy.yml` — on push to `main`: `test` (calls `ci.yml`) → `build` (images →
  GHCR) → `deploy` (SSH to VM). The `build` job `needs: test`, so a failing test
  blocks the deploy entirely.
- Backend job also runs `makemigrations --check --dry-run` to catch model/migration
  drift before deploy.

## Live smoke (post-deploy or local)

```bash
curl https://api.bridgelyn.in/healthz        # 200
curl https://api.bridgelyn.in/readyz          # {"status":"ready", db/cache/event_bus ok}
# login → cookie → authenticated read, see scripts or DEPLOYMENT.md
```
