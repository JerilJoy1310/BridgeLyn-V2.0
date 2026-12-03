# Bridgelyn — Architectural Decision Records

> Append-only. Each entry records what was decided, **why**, and what was
> rejected. If a decision later changes, add a new ADR superseding the old
> one — don't edit history.

---

## ADR-001 — Django REST + React, not full-stack Django templates

**Status:** Accepted (Phase 1)

**Decision:** Backend is a Django REST Framework API. Frontend is a separate
React (Vite + TypeScript) SPA. JWT auth between them via SimpleJWT.

**Rationale:**
- PRD explicitly specifies React/Next.js for frontend
- Persona dashboards have rich interactive state (AI chat, file upload,
  scoring tiles) — server-rendered templates would be friction
- Eventually each persona becomes a federated remote (see ADR-009)

**Rejected:** Django templates + HTMX (faster initial ship but doesn't
match the PRD or the federation roadmap).

---

## ADR-002 — Docker Compose for local infra, Colima as runtime

**Status:** Accepted (Phase 1)

**Decision:** Postgres 16 + Redis 7 run in containers via `docker-compose`
in `infra/docker/`. The container runtime is **Colima**, not Docker Desktop.

**Rationale:**
- Reproducible across team members and machines
- Colima is free + open source + lightweight vs Docker Desktop's bundled GUI
- User explicitly chose Option B (Docker Compose) over native installs

**Commands:**
```bash
colima start --cpu 4 --memory 6 --disk 40   # one-time
cd infra/docker && docker compose --env-file ../../.env up -d
```

---

## ADR-003 — PostgreSQL, not SQLite, even in dev

**Status:** Accepted (Phase 1)

**Decision:** Postgres 16 in dev and prod. Same engine everywhere.

**Rationale:**
- Talent search queries are complex (filters, full-text, scoring) — SQLite
  would not represent prod behaviour
- JSON fields (`student_profile.skills`, `mentor_application.secondary_domains`)
  benefit from native JSONB
- Migrations behave differently between SQLite and Postgres — dev/prod
  divergence would mask bugs

---

## ADR-004 — uv + Python 3.12, not system Python

**Status:** Accepted (Phase 1)

**Decision:** Python venv is created with Astral's `uv`. Python 3.12 is
installed via `uv python install 3.12`.

**Rationale:**
- System Python 3.9 on macOS is too old for Django 5.x
- `brew install python@3.12` had a known libexpat compatibility issue on
  user's macOS — `uv`'s bundled CPython builds avoid system library conflicts
- `uv` is dramatically faster than pip + venv for dep installs

**Note:** `.venv/` has no pip — use `uv pip install`. `pip` commands
inside the venv won't work.

---

## ADR-005 — LiteLLM wrapper with mock-mode fallback

**Status:** Accepted (Phase 2)

**Decision:** All AI calls go through `backend/core/ai/service.py`. The
wrapper is model-agnostic via LiteLLM. **If no provider key is configured,
it returns a deterministic mock response instead of erroring.**

**Rationale:**
- User explicit requirement: model-agnostic, no provider lock-in
- Mock mode lets the entire student journey work in dev/test without paying
  for tokens or even setting up an API key
- One swap to a real key (`GEMINI_API_KEY=…` in `.env`) flips the whole app
  to live AI — no code changes

**Implementation:**
- `complete_structured()` validates LLM JSON against a Pydantic schema
- `complete_text()` for free-form responses
- `is_mock_mode()` exposed so views can render a "Mock response" badge
- Tenacity retry on transient failures

**Rejected:** Direct Google/Anthropic SDK calls (would lock to one provider).
allauth (heavyweight, conflicts with our SimpleJWT setup).

---

## ADR-006 — Custom OAuth, not django-allauth / dj-rest-auth

**Status:** Accepted (Phase 2.5)

**Decision:** Google + LinkedIn sign-in are implemented as thin custom views
in `apps/accounts/views.py` + helpers in `apps/accounts/oauth.py`. We reuse
our existing SimpleJWT plumbing.

**Rationale:**
- allauth adds a lot of templates, signals, and admin surface we don't need
- We already have a fully working JWT auth flow — the OAuth endpoints just
  produce the same JWT pair
- Google uses ID token verification (no client secret needed); LinkedIn uses
  code exchange (does need secret). Both flows fit in ~80 lines of code
  per provider

**Implementation:**
- `verify_google_id_token()` uses `google-auth` library
- `exchange_linkedin_code()` uses `requests` to hit LinkedIn's token + userinfo
- `SocialIdentity` model links a Bridgelyn user to (provider, provider_user_id)
- Account linking by email — if a user already exists with the same email,
  the new social identity is linked rather than creating a duplicate user

---

## ADR-007 — Mobile-first responsive, hard requirement

**Status:** Accepted (Phase 1, reinforced through every subsequent phase)

**Decision:** Every page must work cleanly at 320px viewport (iPhone SE).

**Rules:**
- All buttons + inputs `min-h-[44px]` (Apple/Google HIG touch target)
- Form inputs `text-base` on mobile → `sm:text-sm` ≥ sm (iOS Safari auto-zooms
  on focus when input text is < 16px; `text-base` = 16px)
- Marketing nav has a hamburger drawer below `md:`
- Hero CTAs stack vertically on mobile
- Bento grid collapses to single column
- Sticky scroll Jo story becomes vertical stack
- ATS score tiles stay 2x2 on mobile, not stacked

**Rationale:** User explicitly stated: "one of the key requirements of this
is to ensure it is a completely mobile responsive product." Bridgelyn's
target audience (Indian engineering students) is predominantly mobile.

---

## ADR-008 — Inline `style={{ backgroundColor }}` on critical dark sections

**Status:** Accepted (Phase 2 — Revolut redesign bug fix)

**Decision:** Dark hero, JoStory, ImpactNumbers, TrustMarquee, and dark
floating chips use **both** the Tailwind class `bg-bridgeink-950` AND an
inline `style={{ backgroundColor: "#06121E" }}`.

**Rationale:** A Tailwind config change made mid-session (adding `900/950`
shades to `bridgeink`) didn't propagate cleanly through Vite's HMR. The
generated CSS had the class but it wasn't applied at runtime — text became
white-on-white. Inline style guarantees the colour renders even if the
Tailwind cache is stale.

**Tradeoff:** Slight duplication. Worth it for headline sections that must
always be readable.

---

## ADR-009 — Federation-ready frontend layout (single app today)

**Status:** Accepted (Post-Phase 2.5)

**Decision:** Frontend `src/` is structured as if it were already a Module
Federation monorepo:

- `src/app/` is the host shell
- `src/shared/types/` is `@bridgelyn/shared-types`
- `src/modules/<name>/` are future federated packages
- `@bridgelyn/<name>` path aliases match future package names
- ESLint `eslint-plugin-boundaries` enforces dependency direction
- Each module exposes `index.ts` as its public API
- Each module has `tests/exports.test.*` smoke-testing the barrel

**Rationale:** User wants to migrate to federation in a single day **when
ready**. Doing it now would be premature (one developer, 600 KB bundle, no
multi-team coordination). Deferring without discipline would mean a
big-bang refactor later. The current layout pays the discipline cost (~half
a session, plus enforcement via lint) and removes the refactor cost.

**Migration playbook:** `docs/FEDERATION-MIGRATION.md`

---

## ADR-010 — Persona-based module split, not domain-based

**Status:** Accepted (Post-Phase 2.5)

**Decision:** Future federated apps are persona-shaped (student, mentor,
recruiter, admin, marketing), not domain-shaped (auth, posts, sessions,
search).

**Rationale:**
- Persona dashboards have very little feature overlap (per the PRD)
- Independent deployment cadence will line up with persona-owning teams
- A/B testing or progressive rollouts naturally happen per persona
- Domain modules that *are* cross-persona (auth, jo-ai, ats, payments) live
  as separate `packages/` consumed by multiple persona `apps/`

**Rejected:**
- Pure domain split (would forcibly couple all personas via shared routes)
- Single monolith forever (limits independent team velocity)

---

## ADR-011 — DashboardShell lives in auth, not design-system

**Status:** Accepted (during federation-ready refactor)

**Decision:** `DashboardShell` (the chrome for authenticated dashboards) is
in `modules/auth/components/`, not `modules/design-system/components/`.

**Rationale:** DashboardShell consumes `useAppSelector` and `logoutThunk`
from the auth store. Design-system must remain a leaf module (no app state,
no API knowledge). Moving DashboardShell to auth respects the dependency
direction (`auth → design-system → shared-types`).

**Rejected:** Passing user + logoutHandler as props to keep DashboardShell
in design-system (would push wiring complexity onto every persona app).

---

## ADR-012 — Payments deferred to last phase

**Status:** Accepted (Phase 1 planning)

**Decision:** Payments (Phase 6) is built **last**, after all functional
features.

**Rationale:** User explicit instruction at project kickoff. Payment
integration adds compliance surface (PCI, tax, refunds) that's expensive
to maintain. Delaying it until the rest works lets us validate willingness
to pay before building the rails.

---

## ADR-013 — Auth hardening bundled into one push (Phase 2.7)

**Status:** Accepted (Phase 2.7)

**Decision:** The open security-posture items were implemented as a single
bundled change rather than piecemeal across several sessions:

1. **HttpOnly JWT cookies** — `CookieJWTAuthentication` reads the access token
   from an HttpOnly + `SameSite=Lax` (Secure in prod) cookie first, falling
   back to the `Authorization: Bearer` header for non-browser clients.
   Cookie set/clear helpers centralise the security flags
   (`apps/accounts/authentication.py`).
2. **CSRF + credentialed CORS** — `CORS_ALLOW_CREDENTIALS=True`, cookie flags,
   and `X-CSRFToken` on mutations so the SPA can carry auth cookies safely.
3. **Auth rate limiting** — `django-ratelimit` at `5/m` per IP on the auth
   POST endpoints (`block=True` → 429).
4. **2FA (TOTP) for Super Admin** — `django-otp`. Login returns **202 +
   one-time challenge** when the account has a confirmed device; the JWT pair
   is only issued after `/2fa/verify`. First-time setup mints a provisioning
   URI (QR) + recovery codes via `/2fa/setup` → `/2fa/setup/confirm`
   (`apps/accounts/twofa.py`).
5. **Security headers** — HSTS (1y, preload, includeSubDomains), SSL redirect,
   nosniff, `Referrer-Policy`, COOP in `config/settings/prod.py`. CSP baseline
   documented (django-csp deferred).
6. **Audit log expansion** — `write_audit()` records login success/failure,
   2fa setup success/failure, etc. (`apps/accounts/audit.py`).
7. **Account lockout** — **django-axes** (5 failures → 15-min cooloff, keyed
   on username+IP, reset on success, cache handler).

**Rationale:** These items share the same files, settings, and test surface.
Bundling cost ~7–8h vs ~12h piecemeal, and lands the patterns *before*
Phase 3 adds new endpoints so those inherit the posture for free.

**Rejected:**
- **Hand-rolled lockout** (was the original Session-11 scope) — replaced with
  **django-axes**, a battle-tested library, per the research-and-reuse rule.
- **django-allauth / dj-rest-auth** — would duplicate our working SimpleJWT
  plumbing (consistent with ADR-006).
- **Enforced django-csp now** — deferred; baseline policy documented in
  `prod.py`, to be wired when a CSP-managing dependency is added.

**Verification at landing:** backend 75 tests green, 90% coverage, no pending
migrations; frontend 14/14 smoke tests, clean type build, 0 lint errors.

---

## ADR-014 — Core monolith + 4 satellites (not full microservices)

**Status:** Accepted (post Phase 2.7, before Phase 2.9)

**Context:** Target scale is ~10,000 students with high daily-active usage
(~100–200 req/s peak). The user's explicit goal: *"one app should not bring
down the whole website"* — i.e. fault isolation. Feature scope expanded to
parity with the reference build (`JerilJoy1310/BridgeLyn`): community feed,
jobs, gamification, notifications, events, assessments, discovery, etc.

**Decision:** Adopt a **core modular monolith + four extracted satellite
services**, run multi-instance — NOT full microservices, NOT a single monolith.

- **Core API (Django, run ≥2 instances):** identity/auth, profiles, all four
  personas, mentorship, jobs, verification, assessments, search, admin. System
  of record. Bounded `apps/` already make later extraction cheap.
- **Satellites (Python / FastAPI; realtime is ASGI/Django Channels):**
  1. **AI** — Jo, ATS, recruiter screening, media, newsroom (LLM latency/cost,
     bursty; already isolated behind `core/ai/service.py` with mock fallback).
  2. **Feed/Social** — posts/likes/reposts/showcase (highest read volume,
     cursor pagination, own schema + cache).
  3. **Notifications** — in-app + email (Resend/SMTP) + push (async, must never
     block a request).
  4. **Realtime gateway** — websockets: live banner, feed, presence (long-lived
     connections, scales on connections not requests).

Only these four are extracted because only these have a genuinely different
scaling/failure profile. Everything else stays in core. Extract further
services later **only when load proves the need** — same deferred-discipline
philosophy as the federation-ready frontend (ADR-009).

```
                 ┌──────────── CDN (static + media) ────────────┐
 Browser ─► API Gateway / BFF ─┬─► CORE API (Django, ≥2 inst) ─ Postgres (primary + read replica)
 (federated   (auth, routing,  │     auth, profiles, personas, mentorship,
  React)       rate limit)     │     jobs, verification, assessments, admin
                               ├─► AI SVC (FastAPI) ── external LLMs (LiteLLM)
                               ├─► FEED SVC ── own DB/cache (read-heavy)
                               ├─► NOTIFICATIONS SVC ── Resend / push
                               └─► REALTIME GW (ASGI) ── websockets
   Services link via EVENT BUS (Redis Streams) + REST.
   Shared: Redis (cache/broker/rate-limit), Object storage (S3/R2).
```

**Resilience patterns (how the goal is actually met):**
- Core runs ≥2 instances behind the gateway → no single point of failure
- Async-decouple non-critical work via Celery + event bus (outbox pattern)
- Circuit breakers + timeouts + retries (`tenacity`) on cross-service calls
- Graceful degradation: AI down → mock; feed down → hide feed, app works;
  search down → basic filter fallback
- Bulkheads: per-service DB schemas / connection pools
- Idempotency keys on writes; `/healthz` + `/readyz` probes everywhere

**Language:** Python everywhere (FastAPI for satellites, Django Channels for
realtime) — one toolchain for the current team. Revisit per-service only if a
runtime fit (e.g. Go/Node for sockets) becomes compelling.

**Rationale:** At ~100–200 req/s a single tuned Django instance copes; full
microservices would add network hops, distributed-transaction pain, and ~10×
ops/observability burden for no scale benefit. The four-satellite split buys
the fault isolation the user wants at a fraction of that cost, and the clean
existing boundaries make it low-risk.

**Rejected:**
- **Full microservices (one service per domain)** — operational overkill at
  this scale and team size.
- **Single monolith only** — acceptable for throughput, but a crash/leak in any
  module (e.g. a runaway AI call or websocket storm) degrades everything;
  fails the stated isolation goal.
- **Kafka for the bus** — overkill at 10k users; Redis Streams (already have
  Redis) is sufficient. Revisit if event volume explodes.

**Implementation order:** Phase 2.9 extracts the AI satellite first (lowest
risk, already half-built), stands up the bus + gateway + observability + CI/CD,
then later phases add Feed/Notifications/Realtime as their features land. See
`docs/ROADMAP.md`.

---

## ADR-015 — Event bus: transactional outbox + Redis Streams

**Status:** Accepted (Phase 2.9, increment 3)

**Context:** ADR-014 calls for satellites linked by an event bus so non-critical
work decouples from the request path. The bus must not lose events when a
process crashes mid-publish, and consumers (satellites + in-core handlers like
gamification) must be able to fail/restart without dropping or double-applying
work.

**Decision:** Implement the **transactional outbox pattern** in the core
(`apps/events/`) over **Redis Streams**:

- **Outbox table** (`OutboxEvent`) — domain code calls `publish_event()` inside
  the same DB transaction as the state change, writing a `PENDING` row. The
  event thus commits **atomically** with the business write.
- **Relay** (`relay_pending_events`, run from a Celery task) — drains `PENDING`
  rows onto a single Redis Stream (`bridgelyn:events`) via `XADD`, then flips
  them `PUBLISHED`. Rows are locked with `select_for_update(skip_locked=True)`
  so multiple relay workers never double-publish. Two triggers: an on-commit
  `.delay()` nudge (low latency) + a periodic beat (safety net).
- **Consumers** — Redis consumer groups (`XREADGROUP`/`XACK`); a `BaseConsumer`
  scaffold + `run_event_consumer` command for in-core handlers. Satellites run
  their own consumers against the same stream.
- **Delivery = at-least-once.** A crash between `XADD` and the status update can
  re-publish a row, so every message carries the outbox UUID (`event_id`) and
  consumers must dedupe on it.
- **Single capped stream** (`MAXLEN ~100k`) with an `event_type` field, not
  per-topic streams — sufficient at ~10k students; consumers filter client-side.
- **Dedicated Redis DB** (`/3`) separate from cache (`/0`), celery broker (`/1`),
  and result backend (`/2`) — a stream backlog can't evict cache entries.
- **Event-type registry** (`types.py`) — `publish_event` rejects unregistered
  types so typos fail fast instead of leaking onto the bus.

**Rejected:**
- **Publish directly from the request** (no outbox) — loses events if the
  process dies after commit but before publish; emits ghost events if the publish
  succeeds but the txn rolls back.
- **Kafka** — overkill at this scale (consistent with ADR-014); Redis Streams
  reuses infrastructure we already run.
- **Per-topic streams now** — premature; the single-stream + `event_type`
  filter contract can split into per-topic streams later without changing the
  publisher/consumer API.
- **Celery `apply_async` as the bus** — couples every consumer to the celery
  broker/serialization and gives no replay/consumer-group semantics; Streams are
  a better fit for fan-out to independent satellites.

**Verification at landing:** 21 new tests (publisher/relay/streams/consumer/
task), 86% module coverage; full backend suite 105 green, ≥80% gate held; live
publish→relay→consume smoke confirmed against Redis.

---

## ADR-016 — Observability: health probes + JSON logs + Sentry

**Status:** Accepted (Phase 2.9, increment 4)

**Context:** ADR-014's fault-isolation goal needs a load balancer that can eject
an unhealthy core instance, and operators need structured logs + error tracking
to diagnose a degraded service. The AI satellite already exposes
`/healthz` + `/readyz`; the core Django app had only a single `/api/health/`.

**Decision:** Add a core `core/observability/` module:

- **Health probes** mirroring the satellite: `/healthz` (liveness — process up,
  no dependency checks, cheap) and `/readyz` (readiness — checks Postgres,
  cache Redis, and event-bus Redis; returns **503** with the failing
  dependency named so the balancer stops routing without killing the process).
  Both are unauthenticated. `/api/health/` kept as a back-compat alias.
- **Structured logging** via a `build_logging_config(json=...)` builder:
  human-readable console in dev, one JSON object per line in prod
  (`python-json-logger`) for log shippers. `extra={...}` fields flow through to
  the JSON, so events can carry correlation ids.
- **Sentry** (`sentry-sdk[django]`) initialised only from `prod.py` and **only
  when `SENTRY_DSN` is set** — a no-op in dev/CI, no account required to run.
  `send_default_pii=False` so cookies / `Authorization` headers / request
  bodies never reach Sentry (consistent with the ADR-013 cookie posture).

**Rejected (for now):**
- **Prometheus `/metrics` via `django-prometheus`** — deferred to a tight
  follow-up. Its `PrometheusAfterMiddleware` wants to be *last* in the
  middleware stack, which collides with django-axes's own "must be last"
  requirement (ADR-013); wiring it carelessly risks silently breaking account
  lockout. Worth doing deliberately, not bundled here.
- **Keying JSON logging off `DEBUG`** — made it an explicit `LOG_JSON` flag so a
  developer can reproduce prod log formatting locally.
- **Initialising Sentry in `base.py`** — would report from dev if a DSN leaked
  into a local `.env`; prod-only init is safer.

**Coverage note:** `core` was added to the coverage `source` (was `apps`,
`config` only) so the AI client and observability modules are now measured.

**Verification at landing:** 14 new tests; full backend suite **119 green**,
total coverage 89%, ≥80% gate held, no migration drift; live `/healthz`=200 and
`/readyz`=200 (database/cache/event_bus all ok) against running Postgres+Redis;
prod-config JSON log line + Sentry no-op confirmed.

---

## ADR-017 — Object storage: S3 / Cloudflare R2 for media, env-gated

**Status:** Accepted (Phase 2.9, increment 5)

**Decision:** User-uploaded media (resumes, portfolios, identity docs, post
images) is stored on S3-compatible object storage in prod via `django-storages`
+ `boto3`. Selection is env-gated by `USE_S3`: prod sets it true with bucket +
credentials; dev leaves it false and uses the local filesystem. Static files
stay on the local/WhiteNoise path. The selection logic lives in a pure,
unit-tested helper `core/storage.py::build_storages_config(use_s3)`.

**Why S3-compatible (not S3-only):** the same `boto3` S3 API speaks to AWS S3
**and** Cloudflare R2 (and MinIO) — `AWS_S3_ENDPOINT_URL` switches targets. R2
has no egress fees, which matters for a media-heavy student product. Settings:
`AWS_S3_FILE_OVERWRITE=False` (never clobber an upload), `AWS_DEFAULT_ACL=None`
(bucket policy over per-object ACLs), `s3v4` signing, optional CDN domain that
drives `MEDIA_URL`.

**Rejected:** hardcoding AWS (locks out R2's free egress); storing media in
Postgres/BLOBs (bloats the DB, wrecks the read replica); a custom storage
backend (django-storages is the battle-tested standard — research-and-reuse).

**Verification:** 3 tests; live config check confirmed backend swaps to
`S3Boto3Storage` and the CDN domain drives `MEDIA_URL` when `USE_S3=true`.

---

## ADR-018 — Prometheus /metrics (supersedes the ADR-016 deferral)

**Status:** Accepted (Phase 2.9, increment 6). Supersedes the "Prometheus
deferred" note in ADR-016.

**Context:** ADR-016 shipped health probes + JSON logs + Sentry but deferred
Prometheus because `django-prometheus` wants `PrometheusAfterMiddleware` *last*
in the stack, colliding with django-axes's "must be last" lockout requirement
(ADR-013).

**Decision:** Wire `django-prometheus` with `PrometheusBeforeMiddleware` first
and `PrometheusAfterMiddleware` last, with `AxesMiddleware` sitting **inside**
that bracket (after `AuthenticationMiddleware`, before the After middleware).
Investigation showed the concern was unfounded: axes counts failures via auth
backend signals and returns the lockout response from `process_request`, none of
which the metrics middleware touches. `/metrics` is exposed via
`django_prometheus.urls` and **restricted to internal scrapers at the gateway**
(ADR-019) — it is not publicly reachable in prod.

**De-risking:** the existing `apps/accounts/tests/test_security.py` (13 tests:
rate-limit, lockout, 2FA) stays green with the middleware in place, and a new
test asserts the Before/After bracket with axes inside it. So lockout is proven
unaffected rather than assumed.

**Rejected:** a custom `prometheus-client` `/metrics` view with no middleware
(conflict-free but loses the per-request latency/count metrics that are the
whole point); DB/cache ENGINE instrumentation (deferred — request metrics first,
and swapping the DB engine wrapper is riskier).

**Verification:** 3 new tests + 13 security tests green; live `/metrics` serves
~14 KB of exposition.

---

## ADR-019 — API gateway (Nginx) + multi-instance core

**Status:** Accepted (Phase 2.9, increments 7–8)

**Context:** ADR-014's fault-isolation goal needs the core API to run multiple
instances behind a single ingress, so one crashed/overloaded instance doesn't
take the platform down. ADR-014 left the gateway tech open (Nginx/Traefik/Django).

**Decision:** **Nginx** is the single ingress, doubling as the load balancer:

- One `nginx` service routes `/api/auth/` (tight rate-limit zone, 5r/m) and
  everything else (20r/s zone) to the **core** service, `/ai/` to the AI
  satellite, and `/metrics` only to internal networks. Rate limiting is defence
  in depth on top of django-ratelimit (ADR-013).
- **Core runs 2 replicas** (`deploy.replicas: 2`), served by **gunicorn** (3
  workers each) — `runserver` is dev-only. Replicas are not published; only
  Nginx is (`:8080`).
- Nginx load-balances across replicas using Docker's embedded DNS
  (`resolver 127.0.0.11` + a `set $var` before `proxy_pass`) so it re-resolves
  at request time and round-robins across however many replicas exist, tolerating
  scale up/down without a config change.
- A one-shot **`core-migrate`** service runs migrations before the replicas
  start (`depends_on: service_completed_successfully`) so the 2 replicas never
  race to migrate.
- All of this lives under a compose `gateway` profile, separate from the default
  dev workflow (`runserver` on the host stays the inner-loop).

**Why Nginx over a thin Python BFF:** Nginx is simultaneously the ingress *and*
the LB across the Python replicas. A Python BFF would still need something to
balance across the gunicorn instances, adding a hop and more code to operate.
Nginx is the ops-standard, lowest-overhead choice; deep per-user auth stays in
Django (cookie/JWT, ADR-013), with the gateway handling routing + rate-limit +
health-based balancing. Revisit a Python BFF only if we need request-shaping
logic that's awkward in Nginx config.

**Why gunicorn:** mature, simple, sync-worker WSGI server that fits the Django
core; the async satellites use uvicorn. New replicas health-check on `/readyz`
(ADR-016) so the orchestrator only sends traffic to instances whose DB + cache +
event-bus are reachable.

**Rejected:** Traefik (dynamic config is nice but more moving parts than needed
at this scale); a Python/Django gateway (extra hop + maintenance vs Nginx doing
both jobs); baking `migrate` into the core entrypoint (2 replicas would race).

**Verification:** `docker compose config` resolves the gateway profile (5
services); `nginx -t` passes; gatewayed stack built and brought up with 2 core
replicas, requests load-balanced through `:8080`, `/metrics` reachable only
internally.

---

## ADR-020 — maya-kit built on MUI Core; full-MUI app (drop Tailwind)

**Status:** Accepted (in progress)

**Decision:** The component kit (`@bridgelyn/maya-kit`, renamed from
`design-system`) is rebuilt as a **wrapper layer over MUI Core** (MIT/free). App
code imports only `@bridgelyn/maya-kit`, never `@mui/material` directly — one
seam to theme, restyle, constrain, or swap MUI. The authenticated app migrates
to **full MUI** (components + layout via `Box`/`Stack`/`Grid`/`sx`), **dropping
Tailwind** from app modules (Option B in `docs/MAYA-KIT-MIGRATION.md`). The
**marketing site is out of scope** — it stays Tailwind + Framer Motion and moves
to SSR separately.

**Theming:** a brand MUI theme (`buildTheme(mode, typography)`) with the
Bridgelyn palette, custom radii/type, and **runtime light/dark + typography-theme
switching** via maya-kit's `ThemeProvider` + `useColorMode` + `ThemeToggle`.
Persisted to localStorage; seeds from OS `prefers-color-scheme`.

**Rationale:** no component library existed (everything hand-rolled); MUI Core is
free and batteries-included, and a single wrapper kit gives central control +
trivial theming. Full-MUI (vs Tailwind coexistence) avoids a dual styling system
— justified because the Tailwind-heavy marketing site is leaving for SSR anyway.

**Rejected:** MUI X Pro/Premium (paid — not needed; Community DataGrid suffices);
Tailwind/MUI coexistence as the *end state* (kept only transitionally, page by
page); keeping the hand-rolled kit (reinventing accessible primitives MUI
already ships).

**Boundaries:** maya-kit stays the federation leaf; MUI/Emotion are external
deps (ESLint boundaries unchanged). Federation day needs MUI/Emotion as a shared
singleton — documented, no impact now.

---

## ADR-021 — Phase 3.5 engagement: in-core apps + bus consumers; realtime as an ASGI satellite

**Status:** Accepted (Phase 3.5)

**Context:** ADR-014 names Feed and Notifications as future *satellites* but also
sets the governing principle: *extract a service only when load proves the need*
(the same deferred-discipline as the federation-ready frontend, ADR-009). Phase
3.5 adds the engagement layer — notifications, community feed, student showcase,
gamification, realtime. Building three brand-new FastAPI services with their own
DBs up front is high cost for no current scale benefit, and the event bus +
outbox + consumer scaffold (ADR-015) already make later extraction cheap.

**Decision:**
- **Gamification, Notifications, Feed, Showcase are built in-core** as bounded
  Django apps (`apps/gamification`, `apps/notifications`, `apps/feed`,
  `apps/showcase`). The event-driven ones consume the bus via the `@handler`
  registry aggregated in `apps/events/handlers.py` (run by `run_event_consumer`).
  Each is idempotent on the originating bus `event_id` (at-least-once delivery).
  Frontend mirrors this with one federation-ready feature module per domain
  (`@bridgelyn/{gamification,notifications,feed,showcase}`).
- **Realtime IS extracted as a satellite now** (`services/realtime/`), because it
  genuinely has a different runtime profile: long-lived **websocket** connections
  (ASGI), which don't belong in the WSGI/gunicorn core. It consumes the bus and
  pushes `notification.requested` to connected users; ws clients authenticate
  with the core's SimpleJWT access token (shared secret). The frontend bell uses
  it as an enhancement with a **polling fallback**, so realtime is never a hard
  dependency.
- **Physical extraction of feed/notifications to FastAPI satellites is deferred**
  until load (read volume on feed, fan-out on notifications) justifies it. The
  clean app boundaries + bus contract mean extraction won't change callers.

**Rationale:** Maximises delivered, tested engagement features now while honouring
ADR-014's "extract when proven" rule. Realtime is the one piece extracted eagerly
because the ASGI/connection-scaling mismatch with the core is real, not
speculative.

**Rejected:**
- **Three satellites up front** — operational + schema overhead with no current
  scale payoff; contradicts ADR-014's deferral principle.
- **Realtime via Django Channels in the core** — would force the WSGI core to also
  serve ASGI/websockets, coupling connection-scaling to request-serving (the exact
  thing ADR-014 isolates).
- **Realtime-only (no polling fallback)** — would make the bell hard-depend on the
  gateway; polling keeps the UX working if the socket is down.

**Verification at landing:** backend 215 tests; realtime service 7 tests; frontend
build/lint/20 tests. Live: bus relay → in-core consumers award XP + create
notifications; gateway hub fan-out + ws auth covered by tests.

---

## ADR-022 — Payments dropped for v1 (B2B, billing handled outside the product)

**Status:** Accepted (post Phase 6). Supersedes ADR-012 (which deferred payments
to a last phase).

**Decision:** Bridgelyn v1 ships with **no in-app payment rails**. Phase 7
(Razorpay/Stripe, student premium, mentor payouts, recruiter per-seat) is
**dropped for v1**.

**Rationale:** v1 is a **B2B product** — pricing, contracts, and invoicing are
sales-led and handled **outside the product**. Building payment integration now
would add PCI/tax/refund/compliance surface for no v1 value. The functional
roadmap (Phases 1–6) is complete; the remaining work is hardening + launch
readiness, not a payments phase.

**What stays:** the domain seams that a future billing layer would attach to —
e.g. `recruiters.Company.plan` (free/premium tier) and the mentor session model —
remain in place, so self-serve billing can be added later without rework if the
model changes.

**Rejected:** building Razorpay/Stripe now (premature for a sales-led B2B v1);
removing the `plan` tier field (keeps a clean attach point for later).

---

## ADR-023 — Production deploy: single GCE VM + docker-compose, GitHub Actions CD, test-gated

**Status:** Accepted

**Decision:** Phase-1 production runs the **entire stack on one Google Compute
Engine VM** (`asia-south1`) via `infra/docker/docker-compose.prod.yml` —
core, ai, realtime, worker, beat, consumer, postgres, redis, frontend (nginx),
behind a **Caddy** edge (auto-TLS). Split subdomains: SPA on `bridgelyn.in`,
API + `/ws` on `api.bridgelyn.in`. **CD via GitHub Actions** (`deploy.yml`): push
to `main` → build 4 images → push to GHCR → SSH `compose pull && up -d`. The
build **gates on tests** — `deploy.yml` calls `ci.yml` (`workflow_call`) as a
required `test` job, so nothing ships unless backend (≥80% cov), AI, and
frontend suites pass.

**Rationale:** GCP $300/90-day credit (DO gave only $5). One VM is credit-efficient
(~$60/mo) and fits the always-on workers natively (Cloud Run can't). Designed for
**portability**: every dependency is env-driven (`DATABASE_URL`/`REDIS_URL`/
`CELERY_*`/`EVENT_BUS_URL`/`AI_SERVICE_URL`), Postgres migrates by logical
`pg_dump`, Redis is replaceable with no data migration (durable state is the
Postgres outbox — ADR-015), media already external (R2 — ADR-017). Each component
is its own image, so extracting a satellite or swapping to managed PG/Redis is a
config change, not a rewrite (playbook in `docs/DEPLOYMENT.md`). Cross-subdomain
auth added via env-driven cookie domains (`AUTH_COOKIE_DOMAIN` etc.). Redis runs
`--maxmemory-policy noeviction` so the broker/event-bus stream is never dropped;
realtime stays single-instance (in-memory hub).

**Rejected:** DO App Platform / AWS Fargate (pricier, $5 DO credit); Cloud Run +
Cloud SQL + Memorystore (doesn't fit always-on workers, Memorystore ~$35/mo,
not migratable to the Oracle free-VM fallback); managed Kubernetes (overkill at
this scale — consistent with ADR-014).

## ADR-024 — Brand identity v1: Midnight Navy + Electric Blue + Teal

**Status:** Superseded by ADR-025

**Decision:** First brand pass on maya-kit: navy sidebar, electric-blue
actions, teal accents, Space Grotesk headings; tokens in
`maya-kit/theme/tokens.ts` mirrored into Tailwind, with a WCAG test.

**Rationale:** The founder's brand brief recommended it. After seeing it
implemented, the founder rejected both this and the earlier yellow/white pass.

**Rejected:** Kept only the plumbing (single token source, Tailwind parity and
contrast tests, StatTile/EmptyState/ErrorBoundary); colours replaced by ADR-025.

## ADR-025 — Design language: role-named tokens, "Evergreen" palette, Talent Passport

**Status:** Accepted

**Decision:**
- **Tokens are named by role, not hue:** `action` (buttons, links, active nav,
  brand accent), `proof` (XP, verified stamps, achievements), `jo` (the AI),
  and neutrals `ink`, `deep`, `canvas`, `mist`, `line`, `muted`. A palette change
  is a value change in `tokens.ts` + `tailwind.config.js`, never a class rename.
  Tailwind classes: `bridgeink`, `bridgedeep`, `bridgecanvas`, `bridgeaction`,
  `bridgeproof`, `bridgejo`, `bridgemuted`, `bridgered`, `bridgeamber`.
- **Palette "Evergreen":** green action `#0B7A4B`, gold proof `#FFC531`
  (a fill on light grounds, never text; `proofText` `#875A00` for text),
  amethyst Jo `#6A45F5`, deep forest `#0F2D21` for the passport card and dark
  bands, on a white-mint canvas `#F6F9F7`. Light and dark semantic palettes
  pass WCAG AA (`maya-kit/tests/tokens.test.ts`).
- **Type:** Plus Jakarta Sans (UI and headings, 700–800 headlines, tabular
  figures for numbers); JetBrains Mono only for passport IDs; Inter 800 only for
  the wordmark, whose letterforms and proportions are unchanged. All fonts are
  self-hosted via `@fontsource` (no Google Fonts request; CSP-friendly).
- **Signature components (maya-kit):** `PassportCard` (the student's Talent
  Passport: face, track, level progress, earned stamps), `Stamp`, `RouteTrack`
  (a Jo roadmap as a metro line), `BridgeArcs` (decorative motif), and
  `PersonAvatar`/`AvatarStack` — illustrated caricature faces (DiceBear
  "Notionists" by Zoish, CC0; MIT library) drawn from a seed (the user id), lazy
  loaded; a real photo always wins.
- **Student dashboard** is built only from real API data (gamification,
  verification badges, ATS history, assessment, Jo's latest roadmap via the new
  `GET /api/jo/roadmaps/latest/`, mentorship, jobs, notifications).

**Rationale:** The founder asked for an original, premium, eye-catching
language informed by Stripe, Linear, Sana, Coursera and Brilliant, then for a
fresh colour scheme, better fonts and human faces. Role naming makes further
palette iterations cheap; the passport concept turns "proof, not pedigree" into
UI. Options explored on the "Bridgelyn — design directions" canvas (A–E plus
three alternate palettes: Berry & Apricot, Cobalt & Sun, Coral & Mint).

**Rejected:** Hue-named tokens (every palette change became a repo-wide rename);
Google-hosted fonts (CSP and offline dev); photo stock or AI-generated portraits
(licensing, realism); mono uppercase labels and a serif italic accent (read as
"not good" to the founder).

## ADR-026 — Sign-in portals: one identity, four doors

**Status:** Accepted

**Decision:** Keep a single `User` with a `role` and one login endpoint, but give
each role its own door. `POST /api/auth/login/` takes an optional `portal`
(`student` | `mentor` | `recruiter` | `admin`); if the account belongs to a
different door it returns **403 `wrong_portal`** with the right `portal` and no
tokens. **Super admins can only sign in with `portal=admin`** (password + TOTP),
never through public pages and never through Google/LinkedIn. Social sign-in now
only links to an existing account when the provider verified the email (409
`email_unverified` otherwise). Frontend: `/login` is a door chooser (student,
mentor, recruiter), `/login/{role}` are the doors, `/admin/login` is the
unlisted admin door with the authenticator step; protected areas send
signed-out visitors to their own door; registration and apply pages point to
theirs.

**Rationale:** The founder asked for separate student, mentor, recruiter and
admin logins. Separate *doors* give clear entry points and copy per audience and
let us harden the admin path, without splitting identity (one email, one
account, one audit trail).

**Rejected:** Separate user tables/auth backends per role (duplicated identity,
painful role changes); keeping admins on the public login (larger attack
surface; social login bypassed admin 2FA).

## ADR-027 — Production host moves to AWS: one EC2 server in Mumbai

**Status:** Accepted. Supersedes the GCP hosting part of ADR-023; its
single-server design, compose stack and test-gated CD are unchanged.

**Decision:** Production runs on **one EC2 `t3a.large` in `ap-south-1`**
(Ubuntu 24.04, 40 GiB encrypted gp3, Elastic IP, own VPC), created by Terraform
in `infra/aws/` through a one-command CloudShell bootstrap (`bootstrap.sh`;
state in S3 with native locking). Same `docker-compose.prod.yml`, same
`deploy.yml` (SSH as `deploy`). First boot clones the public repo and writes
`.env.prod` with generated secrets (`scripts/gen-env-prod.sh`), which makes
auto-deploy work from day one. Added over the GCP box: uploads on a private S3
bucket through the **instance IAM role (no access keys)**, nightly `pg_dump` to
S3 (30 days, server cannot delete), daily EBS snapshots via DLM (7 kept),
auto-recover / auto-reboot alarms, a monthly budget alert, Session Manager
access. DNS stays on Cloudflare (DNS-only A records for apex, `www`, `api`).
Accounts from the *new AWS experience* are locked by an AWS-managed SCP
(`RegionFloor`) to one Region (India → `ap-southeast-2`); the bootstrap detects
a denied Region and falls back to the console's Region, and the subnet takes
the Region's first available zone. Mumbai needs a "Sign up for AWS (advanced)"
account (or activating advanced features and editing the SCP).

**As built (2026-11-30):** The founder's account uses the new AWS experience on
the Free plan, so the live server is an **`m7i-flex.large` in `ap-southeast-2`
(Sydney)**: Free-plan eligible, same 2 vCPU / 8 GiB x86 shape, paid from
credits (~US$96/month; the budget counts usage before credits so it warns
before they run out). The Free plan ends when credits run out or after six
months, so the account must move to the Paid plan to keep the site up. DNS is
not on Cloudflare after all: `bridgelyn.in` is registered at Hostinger and uses
Hostinger's nameservers, with A records for apex, `www` and `api`. A
private-preview switch exists (Caddy basic auth generated from the
`SITE_PASSWORD` secret on each deploy); it was on for the first day, then
removed to go public. Social sign-in client IDs live in repo variables (plus
the LinkedIn secret): each deploy bakes them into the SPA and writes them into
`.env.prod`, so the SPA and the API always agree, and production hides the
button of a provider that isn't configured.

**Rationale:** The founder chose AWS (Session 37); the GCP deployment was not
reachable at the time (DNS had moved to Cloudflare, `api.bridgelyn.in` had no
record, auto-deploy was never wired). `t3a.large` is the cheapest x86 2 vCPU /
8 GiB size in Mumbai (~$0.0493/h vs ~$0.0896/h for `t3.large`), and x86 matches
the amd64 images CI builds. One server keeps the bill low (~$45/month) while
keeping ADR-023's portability: every dependency is still an env var.

**Rejected:** ECS Fargate + RDS + ElastiCache (several always-on managed
charges, overkill before launch: same reasoning as ADR-023); Lightsail (no
instance IAM role, so S3 and Session Manager would need stored keys); Graviton
`t4g` (needs multi-arch image builds); Vercel for everything (Services and
Daemons in beta, daemons production-only, Postgres/Redis still external).

## How to add a new ADR

Pick the next number, copy this skeleton:

```
## ADR-NNN — One-line decision

**Status:** Accepted | Superseded by ADR-NNN | Rejected

**Decision:** What we're doing.

**Rationale:** Why we're doing it.

**Rejected:** What we considered and decided against.
```

If a later session needs to reverse course, add a new ADR that says
"Supersedes ADR-X" and explain what changed. Don't delete or rewrite the
old entry — that's the whole point of an append-only log.

---

## ADR-028 — Page anatomy: a deep hero with people, never a blank page

**Status:** Accepted (extends ADR-025)

**Decision:** Every signed-in page follows one anatomy, built from maya-kit:
- **Backdrop** (`AppShell`): a dot grid that fades down the page, faint
  bridge arcs, and the page's nav section as an eyebrow over the h1.
- **`HeroPanel`**: a deep band with an eyebrow, a one-line title with one
  `HeroMark` word in proof gold, 2–4 stats from real data, one main action, and
  a **`PeopleScene`** aside: 3–5 line-drawn faces standing on a bridge arc with
  a stamp. Faces fit the persona (a mentor among students, a recruiter among
  candidates, the admin team) and include the signed-in user's own face where
  known. On phones the scene becomes a compact row of the same faces.
- **`SectionCard`** for every block (icon, title, one action), `Stamp` for
  every status (proof = achieved, verified, high; ai = new, in review, AI;
  ink = done, urgent; outline = neutral, closed), `InitialTile` for companies
  and events, and **`EmptyState`** with faces or Jo instead of a bare
  "nothing here" line.
- Stats never invent numbers; a count taken from a 20-item page shows "20+".
- The home page explains the student journey as a cartoon road map
  (`StudentRoad`): six stops, XP coins, faces and stamps.
- Marketing sections carry the same lines: `Backdrop` (dot grid, bridge arcs,
  sparks) behind every home section and the footer, and line-drawn people in
  the art (the hero's cartoon bridge, face tallies, a crowd).

**Rationale:** The founder asked for the Evergreen look on every page, "with
background lines", and line-drawn caricature people inside the student, mentor,
recruiter and admin pages instead of plain green or white backgrounds. One
anatomy keeps 30+ pages consistent and makes a new page cheap to build.

**Rejected:** Bespoke illustrations per page (cost, drift); stock photos
(licensing, ADR-025); decorative placeholder numbers in heroes.

---

## ADR-029 — Learn, Research and 12 languages

**Context:** a gap review against a competing launch (AhamX) showed Bridgelyn
had proof and placement tools but no structured learning, no research support
and English only — while most students learn best in their own language.

**Decision:**
- **Learn** (`apps/learning`, `@bridgelyn/learn`): paths of short lessons built
  on open-licence sources (every resource names its licence), a three-level check
  after each lesson (recall, understand, apply; pass mark 70%), SM-2 spaced
  review, module projects, and readiness for a target role weighted by evidence
  (verified 100, assessed 85, backed by work 70, self-declared 40). Content lives
  in code (`apps/learning/content/`) and loads on every `migrate`, so a deploy
  ships the library. Ask Jo answers grounded in the lesson; lessons translate on
  demand through the AI layer and are cached for 30 days.
- **Research** (`@bridgelyn/research`): research profile, works and reading
  lists, and research collaborations as an initiative kind.
- **Languages:** i18next with English text as the key; English plus Hindi,
  Bengali, Marathi, Telugu, Tamil, Gujarati, Kannada, Malayalam, Odia, Punjabi
  and Assamese, with Western digits everywhere and Noto Sans fonts loaded per
  script. The choice is stored on the device and on the profile.

**Consequences:** machine-made translations need review by native speakers;
lesson translation and grounded answers need an AI key (mock mode otherwise).

---

## ADR-030 — Careers, free labs, cartoons, mentor courses and project reviews

**Context:** students asked "which jobs does this lead to, and what do they
pay?" and wanted hands-on practice; mentors had no courses or task list.

**Decision:**
- Every path carries a **careers panel**: skills employers ask for, fresher and
  experienced roles, and India salary bands (lakh a year) with trend, the month
  they were checked and links to the published sources. Data lives in
  `apps/learning/content/careers.py`, separate from lessons, so it can be
  re-checked each quarter; tests require sources for every band.
- **Free labs** per path: browser sandboxes, free open-source apps and
  Bridgelyn's own practice pages.
- A **cartoon** per path (`PathArt`): a line-drawn learner on a dark stage
  with that path's tools, drawn from brand tokens.
- Paths have an **audience**: mentor courses ("Mentoring that works") are
  listed only for mentors and admins and 404 for students.
- **Project reviews:** module projects wait for a verified mentor, who approves
  them or requests changes (feedback required). Approval turns the project's
  skills into *assessed* evidence; the student is notified and the reviewer
  earns XP. Reworked or moved projects return to the queue. Mentors never
  review their own work.

**Rejected:** salary figures without sources, or a single "average salary"
(misleading across services and product companies); auto-approving projects.

**Consequences:** salary bands go stale; `CHECKED` and the sources must be
updated together, at least every quarter.


## ADR-031 — Practice lab in the browser, certificates, fairer checks

**Context:** learners needed somewhere to write real code without installing
anything, a credential they can share, and checks that can't be passed by
always picking the same option (78% of answers were option B).

**Decision:**
- **Lab:** Python runs in Pyodide and SQL in sql.js, each in a web worker
  served from our own origin (`public/lab/`, copied from npm by
  `scripts/copy-lab-runtimes.mjs`). A run that takes too long terminates its
  worker. Learners' code never runs on our servers. Checks run in the browser,
  so a solved exercise earns 10 XP once and **never** counts as skill evidence.
  SQL answers are compared with a reference solution's result, computed on the
  server with Python's SQLite against the same seed data.
- **Certificates:** issued once every lesson check in a path is passed; a
  10-character code from an unambiguous alphabet; public verification page
  `/certificates/<code>` showing name, path, skills and mentor-approved
  projects (live count), never the email. The holder's name is snapshotted;
  if it was blank it is filled when they add it.
- **Fair checks:** the loader moves each right answer to a position derived
  from a hash of `slug:question`, so positions are spread and stable.
- **Role matching:** whole-word keyword matching (with plural/-er forms), so
  "java" no longer matches "JavaScript" nor "ml" "HTML".

**Consequences:** the lab adds ~14 MB of static runtime files (revalidated,
not re-downloaded); browsers without module workers can't use the Python lab.

## ADR-032 — Video lessons on every path; talent search ranked by skill proof

**Context:** learners asked for video lessons on every course. Recruiters and
mentors wanted students with a given skill set highlighted, and a skill typed
into a profile is weak evidence on its own.

**Decision:**
- **Video lessons:** each path lists free lectures from open courses
  (freeCodeCamp, Harvard CS50, Andrej Karpathy, Microsoft Research, Life at
  Google, TEDx…) in `learning/content/videos.py`. They play in place from
  YouTube's privacy-enhanced player (`youtube-nocookie.com`), which loads only
  after the learner presses play; each also links out to YouTube. Every id was
  checked with YouTube's oEmbed endpoint, which also confirms the owner allows
  embedding (candidates that refuse embedding were dropped). Bridgelyn doesn't
  host or copy the videos, and watching is not skill evidence.
- **Skill proof in talent search:** searching by skill ranks students by their
  strongest proof of each skill: verified by Bridgelyn (6) > mentor-approved
  project (5) > course certificate (4) > passed lesson check (3) > published
  project (2) > listed on profile (1). Every searched skill must be shown;
  "Proven skills only" needs at least a passed lesson check. Matching ignores
  case and treats "React" and "React.js" as one skill, while "Java" never
  matches "JavaScript". Up to five skills, comma-separated. Each card says how
  each searched skill is shown and lists proven skills with the project,
  course or lesson behind them.
- **Mentors:** verified mentors use the same search at `/mentor/students`. The
  route lives in the app shell, so the mentor persona still doesn't import
  `discovery`. Opening a profile tells the student a mentor looked, as it does
  for recruiters.

**Consequences:** a skill search adds a few subqueries per skill, fine at
today's scale; add indexes if it grows. Videos can disappear when their owners
remove them: re-check ids when the library is reviewed (cards keep a link out
to YouTube).
