# Bridgelyn — Session history

> Append-only chronicle of what each working session accomplished. Future
> Claude (or human) sessions read this to get the narrative quickly.

## Session 0 — Project kickoff (PRD analysis)

**Input:** Two PDFs from `~/Downloads`:
- `Bridgelyn_DOC Engg Team.pdf` — full PRD (20 pages)
- `Bridgelyn_Pitch_Deck - Final.pdf` — pitch deck (23 pages)

**Decisions made:**
- Stack: Django REST + React + Tailwind + Redux + Framer Motion
- Database: PostgreSQL via Docker Compose (Colima as runtime)
- AI: Model-agnostic via LiteLLM
- OAuth: Google + LinkedIn (slotted as Phase 2.5)
- Payments: Last phase (deferred per user)
- Federation-ready architecture from day one

**ECC installed:** Full profile of `affaan-m/ECC` was installed under
`~/.claude/` (skills, agents, rules, hooks). 220+ skills now available.

**GitHub:** `unnikk45-oss/bridgelyn-mvp` (SSH-authed).

---

## Session 1 — Phase 1: Auth + persona scaffolds

**Commit:** `777250b feat: bootstrap Phase 1 — auth, persona scaffolds, React shell`

**Backend built:**
- Django 5.1 project with split settings (`base/dev/prod`)
- Custom `User` model with `UserRole` enum (student/mentor/recruiter/super_admin)
- JWT auth via SimpleJWT (login/refresh/logout/me/verify-email)
- `apps/students/` — StudentProfile, onboarding wizard
- `apps/mentors/` — MentorApplication + MentorProfile + verification queue
- `apps/recruiters/` — Company + RecruiterProfile (domain-verified registration)
- `apps/admin_panel/` — SuperAdminInvite + audit log + mentor decision endpoint
- 19 REST endpoints under `/api/auth`, `/api/students`, `/api/mentors`,
  `/api/recruiters`, `/api/admin`
- OpenAPI docs at `/api/schema/swagger-ui/`
- **30 tests passing, 92% coverage**

**Frontend built:**
- Vite + React + TypeScript + Tailwind + Redux Toolkit
- JWT axios client with auto-refresh interceptor + queue
- Role-based protected routes
- Auth pages: Login, Student Register, Recruiter Register, Mentor Apply,
  Email Verify
- Placeholder dashboards for all 4 personas
- Marketing placeholder homepage

**Infra:** Postgres 16 + Redis 7 healthy in Docker.

---

## Session 2 — Marketing homepage v1

**Commit:** `1700c28 feat(frontend): polished marketing homepage`

Built first real homepage with 14 sections (Hero, Talent Paradox, Pillars,
Jo, ATS, Mentorship, Psychometrics, Verified Identity, LinkedIn comparison,
Journey, Impact Goals, Persona CTAs, Footer). Framer Motion scroll reveals,
animated count-up on impact numbers.

---

## Session 3 — Phase 2: Jo AI + ATS

**Commit:** `09a4c97 feat(phase-2): Jo agentic AI + ATS résumé intelligence`

**Backend:**
- `backend/core/ai/service.py` — LiteLLM wrapper with mock-mode fallback,
  Pydantic schema validation, tenacity retries
- `apps/jo_ai/` — F-JO-01/02/03 endpoints (roadmap, skill gap, resume advice)
- `apps/ats/` — PyMuPDF + python-docx parsing, deterministic scoring
  engine (ATS compatibility, quality score, industry match, missing skills)
- **20 new tests, 50 total, 90.9% coverage held**

**Frontend:**
- `/student/jo` — Jo console with roadmap + gap forms and rich result panels
- `/student/ats` — file upload, score tiles, missing skills
- "Mock response" amber badge surfaces when no LLM key configured

---

## Session 4 — Mobile-first responsive pass

**Commit:** `fee744c fix(frontend): mobile-first responsive pass across product`

**Trigger:** User said "one of the key requirements of this is to ensure
it is a completely mobile responsive product."

**Fixed:**
- Marketing nav got a hamburger drawer (links + 4 persona CTAs)
- All buttons → `min-h-[44px]`, `py-2.5`
- All inputs → `text-base` mobile (kills iOS auto-zoom), `sm:text-sm`
- DashboardShell → icon-only sign-out on mobile, text scaling
- ATS score tiles → 2x2 grid on mobile (not 4 stacked)
- ATS dial 256px → 192px on mobile
- Hero CTAs stack vertically on mobile
- Section padding scales `py-16 → py-24`
- index.html: theme-color, viewport-fit, real title, description

---

## Session 5 — Revolut-inspired homepage rebuild

**Commit:** `7491839 feat(frontend): Revolut-inspired homepage rebuild`

**Trigger:** User asked: "can you also take reference of revolut.com and
build a modernized dynamic web page."

**Built new components:**
- `Hero.tsx` — dark `bridgeink-950` background with **mouse-tracked teal
  glow**, violet accent blur, grid texture, animated phone mockup with
  ATS dial + progress bars + XP chip + floating endorsement chips
- `TrustMarquee.tsx` — infinite CSS scroll strip
- `TalentParadoxDark.tsx` — oversized 70%/17%/83% stats with hand-drawn
  underline on "convert", highlighted-keyword conclusion block
- `PillarsBento.tsx` — bento grid (Jo dominates 4×2, others 2×1)
- `JoStory.tsx` — **sticky left column + scrolling capability cards**
- `ImpactNumbers.tsx` — massive 7xl-8xl counters animating from zero
- `PersonaCards.tsx` — tilted (-1°/0°/+1°) cards, straighten on hover
- `Marquee.tsx`, `useMouseGlow.ts` — reusable utilities
- New Tailwind colours `bridgeink.900/950`, animations `marquee/glow/float`

**Killed unused legacy:** Pillars, TalentParadox, PersonaCTAs, ImpactGoals,
JoFeature (later deleted in federation refactor).

---

## Session 6 — Bug fix: dark hero rendered light

**Commit:** `0c51060 fix(frontend): dark hero rendering as light — use inline color fallback`

**Trigger:** User screenshot showed white-on-white text in the hero.

**Cause:** New `bridgeink.900/950` shades added to `tailwind.config.js`
mid-session, but Vite's HMR didn't propagate the new class through; the
generated CSS had `.bg-bridgeink-950` but it wasn't applied to the section
element.

**Fix:** Inline `style={{ backgroundColor: "#06121E" }}` on the four dark
sections (Hero, JoStory, ImpactNumbers, TrustMarquee) and floating chips.
Dynamic class strings switched to working `bg-bridgeink` (DEFAULT shade)
for PillarsBento + PersonaCards.

This is ADR-008.

---

## Session 7 — Theme-aware nav for dark hero

**Commit:** `4919a79 fix(frontend): theme-aware nav for dark hero`

**Trigger:** User screenshot showed slate-600 nav text invisible on the
dark hero.

**Fix:** Nav derives an `onDark` flag (`!scrolled && !drawerOpen`) and
flips every nav element to light theme over the dark hero. `Brand`
component now takes `variant="dark"|"light"`.

---

## Session 8 — Phase 2.5: Google + LinkedIn OAuth

**Commit:** `33e0255 feat(auth): Google + LinkedIn OAuth (Phase 2.5)`

**Trigger:** User asked when Google login would happen. Recommended doing
it before Phase 3; user said yes plus add LinkedIn.

**Backend:**
- `apps/accounts/oauth.py` — `verify_google_id_token` + `exchange_linkedin_code`
- `SocialIdentity` model linking users to (provider, provider_user_id)
- `POST /api/auth/google/` and `/api/auth/linkedin/` views
- Account linking by email: existing email match → new identity linked
- **10 new tests, 60 total, 90.8% coverage held**

**Frontend:**
- `GoogleButton` — Google Identity Services with branded button
- `LinkedInButton` — OAuth code flow popup
- `LinkedInCallbackPage` for `/auth/linkedin/callback`
- Wired into LoginPage (both), StudentRegister (Google), MentorApply (LinkedIn)
- Both buttons render a "disabled — set ENV" notice when no client ID

**User configured:** Google client ID set in both `.env` files. LinkedIn
not yet configured.

---

## Session 9 — Jo dedup

**Commit:** `8cc9981 fix(frontend): dedupe Jo content between Bento and JoStory`

User noticed the bento "Meet Jo" tile and the JoStory section both led with
chat-style mockups. Bento Jo tile demoted to teaser + "Tour Jo →" anchor
link; JoStory below is the deep dive.

---

## Session 10 — Federation-ready frontend refactor

**Commit:** `2b1d53b refactor(frontend): federation-ready module layout`

**Trigger:** User wants future migrations to Module Federation in a single
day. Need boundary discipline now, deferred federation later.

**Restructured:**
- `src/app/` — host shell
- `src/shared/types/` — `@bridgelyn/shared-types`
- `src/modules/<name>/` — 9 future federated packages
- Per-module `index.ts` barrels (public API only)
- Path aliases `@bridgelyn/*` in `tsconfig.app.json`, `vite.config.ts`,
  `vitest.config.ts`
- ESLint `eslint-plugin-boundaries` enforcing dependency direction
- Vitest + Testing Library installed, smoke tests per module
- `CLAUDE.md` at repo root with the rules
- `docs/FEDERATION-MIGRATION.md` with the 1-day playbook
- `memory/bridgelyn_architecture.md` so future sessions follow the rules

**Tests:** 9 test files, **14 tests passing**. **Zero boundary violations.**
Build clean.

---

## Session 11 — Session continuity docs + auth-hardening scope decision

**Commits:**
- `2b1d53b refactor(frontend): federation-ready module layout`
- `7c40b40 docs: session continuity for cold-start pickup`

**Trigger:** Two distinct user asks:
1. "ensure for all my future changes or sessions, the implementations are
   in such a way that i can migrate to federated modules in a day"
2. "can you also store session history of all our thoughts, decisions,
   future plans and anything else which i missed to load if the sessions
   gets off"

**Built:**
- Federation-ready frontend layout — `src/app/`, `src/shared/types/`,
  `src/modules/<name>/` with per-module `index.ts` barrels, ESLint
  boundaries plugin (0 violations), Vitest + 14 smoke tests, path aliases
  matching future `@bridgelyn/<name>` package names in tsconfig + vite +
  vitest configs. See ADR-009, ADR-010, ADR-011.
- `CLAUDE.md` at repo root with session continuity reading order + user
  communication style + module boundary rules
- `docs/ROADMAP.md`, `docs/SESSION-LOG.md` (this file), `docs/DECISIONS.md`
  (12 ADRs), `docs/ENVIRONMENT.md`, `docs/FEDERATION-MIGRATION.md`
- 6 memory entries (`user_role.md`, `feedback_workflow.md`,
  `feedback_mobile_first.md`, `bridgelyn_architecture.md`,
  `project_phase_state.md`, `reference_bridgelyn_docs.md`)
- Session checkpoint at
  `~/.claude/session-data/2026-06-05-bridgelyn-s11-session.tmp`

**Decided (end-of-session):** Next pickup is **Phase 2.7 — Auth hardening
(bundled)**, not Phase 3. User asked whether to move JWTs from
localStorage into httpOnly cookies and whether to bundle other open
security posture items. Answer: bundle 7 tight items into one push
because they share files + test surface — piecemeal cost ~12 hours,
bundled ~7-8. Scope: httpOnly cookies + CSRF + auth rate limiting + 2FA
enforcement on Super Admin + security headers + audit log expansion +
account lockout. Will land as ADR-013.

**Notes for next session:**
- Pickup is Phase 2.7 (auth hardening), not Phase 3
- Use existing infra (django-otp, AdminAuditLog, SimpleJWT) — don't
  introduce allauth/dj-rest-auth
- Retain `Authorization: Bearer` header path as fallback for non-browser
  clients (future mobile apps)
- Backend rate limiting: `django-ratelimit` library
- Dev server cookies need CORS allow-credentials = True (already set)
- Cookie domain in prod: `Domain=.bridgelyn.in` if API/SPA on different
  subdomains; not needed for single domain
- All backend tests in `apps/accounts/tests/` will need rewrites to expect
  `Set-Cookie` headers rather than JSON tokens — budget ~2 hours for tests

---

## Session 12 — Phase 2.7: Auth hardening (bundled)

**Commit:** _(this session)_ `feat(auth): bundled auth hardening (Phase 2.7)`

**Trigger:** Cold pickup — user asked to load history and continue. The
Phase 2.7 work was found already implemented in the working tree but
uncommitted and undocumented. This session verified, finished, and shipped it.

**Built (all 7 scope items — see ADR-013):**
- `apps/accounts/authentication.py` — `CookieJWTAuthentication` (HttpOnly
  cookie first, Bearer-header fallback) + cookie set/clear helpers
- `apps/accounts/twofa.py` — TOTP 2FA for Super Admin (202 challenge flow,
  setup with QR provisioning URI + recovery codes)
- `apps/accounts/audit.py` — `write_audit()` for auth events
- `views.py` / `urls.py` — `django-ratelimit` 5/m on auth POSTs, 2FA + cookie
  wiring on login/logout/refresh
- `settings/base.py` — django-axes lockout (5 fails → 15 min, username+IP)
- `settings/prod.py` — HSTS/SSL-redirect/nosniff/Referrer-Policy/COOP,
  CORS allow-credentials, CSP baseline documented
- Frontend `auth/api/client.ts`, `auth/api/auth.ts`, `store/authSlice.ts` —
  `withCredentials`, cookie-aware flow, 2FA challenge handling
- New deps: `django-otp`, `qrcode[pil]`, `django-ratelimit` (+ django-axes)

**Fixed:** 5 pre-existing frontend lint errors (newer
`react-hooks/set-state-in-effect` rule + one unused catch binding) — none in
Phase 2.7 files; resolved with justified per-line disables / optional catch.

**Verification:** backend 75 tests pass, 90% coverage, no pending migrations;
frontend 14/14 smoke tests, clean build, `npm run lint` exit 0.

**Notes for next session:**
- **Phase 3 — Mentorship sessions** is now next (see ROADMAP "Phase details").
- Lockout uses **django-axes** (not the hand-rolled approach in the old
  Session-11 scope) — see ADR-013.
- CSP is documented in `prod.py` but **not yet enforced** — wire `django-csp`
  before public launch.
- LinkedIn OAuth creds still unset; Google is configured.
- Infra note: Colima/Postgres/Redis were down at session start — bring them up
  with `cd infra/docker && docker compose --env-file ../../.env up -d`.

---

## Session 13 — Scale architecture + Phase 2.9 increment 1 (AI satellite)

**Commits:**
- `0c670a8 docs: scale architecture (ADR-014) + feature-parity roadmap`
- `0d96128 feat(ai): extract AI satellite service (Phase 2.9, increment 1)`

**Trigger:** User wants full feature parity with the reference build
(`JerilJoy1310/BridgeLyn`) for a 10k-student / high-DAU product, with a robust
architecture where "one app should not bring down the whole website."

**Analyzed:** Cloned the reference repo (React + Firebase/Firestore + Postgres
+ Gemini + Express, 64 components / ~30k LOC). Produced a feature-parity gap
list — biggest net-new pillars vs our MVP: community feed, jobs board,
gamification, student showcase, notifications, events, assessments, discovery.

**Decided (ADR-014):** Core monolith + 4 satellites (AI, Feed, Notifications,
Realtime), Python/FastAPI everywhere, Redis Streams bus, multi-instance core
for fault isolation. Rejected full microservices (overkill at 10k) and single
monolith (fails isolation goal). ROADMAP rewritten: phases 2.9 → 3 → 3.5 → 4
→ 5 → 6 → 7 with reference features mapped per owning service.

**Built (Phase 2.9 increment 1 — AI satellite):**
- `services/ai/` — standalone FastAPI service: `/v1/chat`, `/healthz`,
  `/readyz`; framework-free LiteLLM wrapper + mock fallback; Dockerfile, 4
  tests, README, own venv.
- `backend/core/ai/` — strangler-fig client seam: `client.py` (httpx +
  3-state circuit breaker), `service.py` `_try_real_chat()` prefers remote,
  falls back in-process→mock. **Public API unchanged** → jo_ai/ats and all
  prior tests untouched. 9 new client/breaker tests.
- Wiring: `AI_SERVICE_URL` (+timeout/breaker) settings, docker-compose `ai`
  profile, `.env.example` docs.

**Verified:** backend 84 tests green (was 75); AI service 4 tests green; live
core→service smoke confirmed remote path + graceful fallback.

**Also shipped (increment 2 — CI/CD):** `73ccbed` — GitHub Actions
(`.github/workflows/ci.yml`): backend job (postgres+redis services, migration
drift check, pytest `--cov-fail-under=80`), ai-service job, frontend job
(npm ci / lint / vitest / build). Validated locally; not yet pushed to GitHub.

**Notes for next session:**
- Phase 2.9 remaining increments: event bus (Redis Streams + outbox), API
  gateway/BFF, observability (Sentry/health/metrics), S3/R2 storage, Postgres
  read replica, multi-instance core.
- Suggested next: event bus (Redis Streams + outbox) — the backbone the
  Engagement-layer satellites (Feed/Notifications) will subscribe to.
- AI service runs standalone via `uvicorn app.main:app --port 8100` or
  `docker compose --profile ai up`. Core uses it only when `AI_SERVICE_URL`
  is set (unset = in-process, the default).
- A stray AI uvicorn may still be running on :8100 from the smoke test
  (`lsof -ti:8100 | xargs kill`).

---

## Session 14 — Phase 2.9 increment 3: event bus (outbox + Redis Streams)

**Commit:** _(this session)_ `feat(events): event bus — transactional outbox + Redis Streams (Phase 2.9, increment 3)`

**Trigger:** Cold pickup — user asked to load the session docs, then "continue
on event bus" (the next Phase 2.9 increment per ROADMAP).

**Built (`backend/apps/events/`, see ADR-015):**
- `models.py` — `OutboxEvent` (PENDING/PUBLISHED/FAILED, attempts, payload JSON,
  `status+created_at` index).
- `publisher.py` — `publish_event()` writes to the outbox inside the caller's
  txn (atomic with the business write); validates against the event-type
  registry; schedules an on-commit relay nudge.
- `streams.py` — Redis Streams transport (`XADD`/`XGROUP`/`XREADGROUP`/`XACK`),
  single capped stream `bridgelyn:events`, JSON payload in the `data` field.
- `relay.py` — `relay_pending_events()` drains PENDING→stream→PUBLISHED with
  `select_for_update(skip_locked=True)`, per-row retry, parks as FAILED after
  `EVENT_OUTBOX_MAX_ATTEMPTS`.
- `tasks.py` — Celery `relay_outbox_events` (on-commit nudge + periodic beat).
- `consumer.py` — `@handler` registry + `dispatch` + `run()` read/dispatch/ack
  loop; `run_event_consumer` management command.
- `types.py` — event-type constants + `KNOWN_EVENT_TYPES` registry.
- `admin.py` (read-only outbox view), `README.md`, migration `0001_initial`.
- Wiring: `EVENT_BUS_*` settings + `CELERY_BEAT_SCHEDULE` relay in `base.py`,
  `apps.events` in INSTALLED_APPS, `.env.example` block.

**Verified:** 21 new tests (86% module coverage); full backend suite **105
green**, ≥80% gate held, no migration drift; lint clean. Live
publish→relay→consume smoke confirmed against the running Redis.

**Notes for next session:**
- Phase 2.9 remaining: API gateway/BFF, observability (Sentry/health/metrics),
  S3/R2 storage, Postgres read replica, multi-instance core.
- Delivery is **at-least-once** — every message carries the outbox UUID as
  `event_id`; all consumers (satellites + in-core handlers) must dedupe on it.
- Consumer groups read `>` (live only) and are created at the stream tail, so a
  freshly-created group does **not** replay history — long-running consumers
  create their group before events flow.
- No event emitters wired into domain code yet — this is the backbone;
  `post.created`, `session.attended`, etc. get emitted as those features land
  (Phase 3 / 3.5).
- CI (`.github/workflows/ci.yml`) still validated-locally-only, not yet pushed.

---

## Session 15 — Phase 2.9 increment 4: observability (health / JSON logs / Sentry)

**Commit:** _(this session)_ `feat(observability): health probes + JSON logging + Sentry (Phase 2.9, increment 4)`

**Trigger:** Continued Phase 2.9 after the event bus. Picked observability next
because the load balancer (API gateway increment) and multi-instance core both
need readiness probes, and ops needs structured logs + error tracking.

**Built (`backend/core/observability/`, see ADR-016):**
- `health.py` — `/healthz` (liveness) + `/readyz` (readiness: Postgres + cache
  Redis + event-bus Redis, 503 + failing-dep name when any is down). Wired in
  `config/urls.py`; `/api/health/` kept as a back-compat alias. Mirrors the AI
  satellite's probes.
- `log.py` — `build_logging_config(json=...)`: console in dev, JSON (one object
  per line via `python-json-logger`) in prod; `extra={}` fields propagate.
- `sentry.py` — `init_sentry()`, DSN-gated no-op, `send_default_pii=False`;
  called only from `prod.py`.
- Settings: `LOGGING`/`SENTRY_*` env wiring in `base.py`, dev=console+DEBUG,
  prod=JSON+Sentry. `.env.example` block. Added `sentry-sdk[django]` +
  `python-json-logger` to requirements.
- `pyproject.toml`: added `core` to coverage `source` (AI client + observability
  now measured).

**Verified:** 14 new tests; full backend suite **119 green**, total coverage
**89%**, ≥80% gate held, no migration drift, ruff clean. Live `/healthz`=200 and
`/readyz`=200 (database/cache/event_bus all ok) against running Postgres+Redis;
prod-config JSON log line + Sentry no-op confirmed.

**Notes for next session:**
- **Prometheus `/metrics` is the one observability piece still pending** —
  deferred because `django-prometheus`'s after-middleware wants to be last,
  colliding with django-axes's must-be-last lockout requirement (ADR-013).
  Do it deliberately (verify axes lockout still works after wiring).
- Phase 2.9 remaining: API gateway/BFF, Prometheus metrics, S3/R2 storage,
  Postgres read replica, multi-instance core.
- The AI satellite (`services/ai/`) should also adopt the JSON log format for
  consistency when convenient (currently plain logging).
- CI (`.github/workflows/ci.yml`) does **not** gate the backend on ruff (only
  frontend lints) — a pre-existing E501 lives in `base.py:135`.

---

## Session 16 — Phase 2.9 increments 5–8: storage, Prometheus, gateway, multi-instance

**Commits:**
- `10253c2 feat(storage): S3 / Cloudflare R2 media backend, env-gated`
- `c26b03a feat(observability): Prometheus /metrics with request instrumentation`
- `0e5b764 feat(infra): Nginx API gateway + multi-instance core`
- _(this)_ `docs: ADR-017/018/019 + roadmap + session log`

**Trigger:** User asked to do all four remaining Phase 2.9 increments "in
parallel." Explained true parallel is a poor fit (shared files: settings/compose/
urls/env/docs; and multi-instance depends on the gateway) and instead did them
back-to-back in dependency order, committing each. Also: user set a workflow
rule — load Claude Code skills on-demand per section, never bulk-load (saved to
project memory: `feedback-skill-loading`, `reference-skill-map`).

**Built:**
- **S3/R2 storage (ADR-017):** `core/storage.py::build_storages_config`,
  `USE_S3`-gated `STORAGES` + S3/R2 settings (endpoint_url for R2, CDN domain
  drives MEDIA_URL), `django-storages`. FS fallback in dev. 3 tests.
- **Prometheus /metrics (ADR-018, supersedes ADR-016 deferral):**
  `django-prometheus` with Before-middleware first / After-middleware last,
  axes inside the bracket. Proved lockout unaffected — `test_security.py` (13)
  stays green + a bracket-assertion test. `/metrics` internal-only at gateway.
- **Nginx gateway + multi-instance core (ADR-019):** `backend/Dockerfile`
  (gunicorn, 3 workers), `infra/docker/nginx/default.conf` (routing, rate-limit
  zones, LB via Docker DNS resolver), compose `gateway` profile (one-shot
  core-migrate → core×2 with /readyz healthcheck → nginx :8080).

**Verified:** backend suite **125 green**, ~89% coverage, no migration drift
(after storage + prometheus). Gateway stack built and run live: `/healthz`,
`/readyz` (db/cache/event_bus ok), `/metrics`, `/api/schema/` all 200 through
Nginx :8080; 11 requests load-balanced 6/5 across both core replicas; gateway
containers then torn down (pg/redis left up).

**Notes for next session:**
- **Phase 2.9 has ONE item left: Postgres read replica** + Redis hot-read cache
  (Django DB router). Deferred — gateway/multi-instance/bus (what later phases
  need) are all in. After that → Phase 3 (Mentorship).
- The `gateway` profile is opt-in; default dev inner-loop is still
  `manage.py runserver` on the host. Bring-up command is in ROADMAP "Next pickup".
- Core image runs `config.settings.prod` by default (Dockerfile); the gateway
  compose profile overrides to `config.settings.dev` for local smoke. Wire prod
  env (real SECRET_KEY, ALLOWED_HOSTS, USE_S3, SENTRY_DSN, LOG_JSON=true) when
  deploying for real.
- New deps: `django-storages`, `django-prometheus`, `gunicorn`,
  `sentry-sdk[django]`, `python-json-logger` (all in requirements.txt).
- Pre-existing `ruff` E501 at `base.py` password-validator line — not gated by
  CI (backend isn't ruff-linted in CI), left untouched.

---

## Session 17 — Phase 3 start: mentorship booking backend + API

**Commits:**
- `51e9ffd feat(mentorship): availability + session models + booking service`
- `a6c8ccf feat(mentorship): booking + session lifecycle REST API`
- _(this)_ `docs: Phase 3 progress (mentorship backend)`

**Trigger:** Phase 2.9 done → user said "go ahead" to start Phase 3 (Mentorship).

**Built (new `apps/mentorship/` — session lifecycle, separate from
`apps/mentors/` identity/application):**
- **Models:** `MentorAvailability` (recurring weekly window in the mentor's own
  IANA timezone) and `MentorSession` (modes virtual/phone/in_person; status
  requested→confirmed→completed/cancelled/no_show; derived `scheduled_end` for
  indexable overlap queries).
- **`booking.py`:** timezone-aware slot validation (converts the UTC instant
  into the window's tz, checks weekday + range, rejects window-crossing) and
  half-open interval conflict detection for **both** mentor and student, under
  `select_for_update` so concurrent bookings can't double-book. Emits
  `session.booked` on the event bus (ADR-015).
- **`lifecycle.py`:** confirm/complete/cancel/no_show state machine with role +
  ownership checks; completion bumps `MentorProfile.sessions_completed` and
  emits `session.attended`.
- **REST API** (`/api/mentorship/`): availability CRUD (own only), mentor
  browse (`?domain=`), a mentor's public windows, student booking, my-sessions
  (mentor or student), status-transition endpoint. Role-gated (IsMentor/IsStudent).
- 28 tests (tz conversion, window edges, conflicts/adjacency, event emission,
  API perms, lifecycle transitions).

**Verified:** full backend suite **153 green**, 90% coverage, no migration drift,
ruff clean. Migration applied to the dev DB.

**Notes for next session — Phase 3 remaining:**
- **Daily.co room** creation on `confirm` for virtual sessions (DAILY_API_KEY in
  `.env`, already slotted). Set `meeting_url` on the session.
- **Celery beat reminders** (24h + 1h before `scheduled_start`) — wire a beat
  task + a periodic scan, or schedule per-session via `apply_async(eta=...)`.
- **No-show automation** (auto-flag CONFIRMED sessions whose end passed without
  completion) — Celery beat sweep.
- **Reviews + endorsements** (F-MNT-06/07) — model + endpoints, recompute
  `MentorProfile.average_rating`.
- **Frontend** (not started): mentor browse/matching, student booking flow,
  mentor session queue dashboard. **Load `frontend-patterns` + `coding-standards`
  (+ `react-review`/`react-test`) per the skill policy** when starting the UI.
- Skill-loading policy is now in project memory (`feedback-skill-loading`,
  `reference-skill-map`): load skills on-demand per section, never bulk-load.

---

## Session 18 — Phase 3 to demoable: Daily.co + full booking UI

**Commits:**
- `3f45b42 feat(mentorship): Daily.co rooms + booking UI`
- _(this)_ `feat(mentorship): demo seed command + docs`

**Trigger:** User: "continue Phase 3 and confirm so I can demo."

**Built:**
- **Daily.co video (`apps/mentorship/video.py`):** room creation with mock
  fallback when `DAILY_API_KEY` is unset (ADR-005 philosophy). Wired into the
  `confirm` transition for virtual sessions → sets `meeting_url`. Settings +
  3 tests.
- **Frontend `@bridgelyn/mentorship` feature module:** typed API client; module
  aliases added to tsconfig/vite/vitest + eslint boundaries (student + mentor
  may import it). Smoke test.
- **Student `MentorshipPage`** (`/student/mentors`): browse mentors, view a
  mentor's availability, book (datetime/mode/duration/topic), see + cancel my
  sessions, join-video link on confirmed virtual sessions.
- **Mentor `MentorSessionsPage`** (`/mentor/sessions`): manage weekly
  availability (add/remove windows in browser tz), session queue with
  confirm/complete/no-show. Dashboard tiles link into both.
- **`seed_demo` management command:** idempotent — loginable mentor
  (`mentor@demo.test`) with wide availability + student (`student@demo.test`),
  password `demopass1234`.

**Verified:** backend **156 green**, 90% cov, no drift; frontend 16 tests, lint
(boundaries) clean, build clean. **Live end-to-end over HTTP confirmed**:
student login → browse → book virtual (201) → mentor login → confirm (200) →
Daily.co mock room URL set. Backend on :8000, frontend on :5173 (left running).

**Demo steps:** seed → open http://localhost:5173 → login as student → "Find a
mentor" → book; login as mentor → "My mentoring schedule" → confirm.

**Notes for next session — Phase 3 remaining:**
- Celery beat reminders (24h + 1h before `scheduled_start`); no-show automation
  (sweep CONFIRMED sessions whose end passed); reviews + endorsements
  (F-MNT-06/07) recomputing `average_rating`.
- `DAILY_API_KEY` unset → mock room URLs (fine for demo); set it for real rooms.
- A confirmed demo session already exists between the seed users (from the smoke
  test) — cancel it in-UI if you want a clean slate.

---

## Session 19 — maya-kit-over-MUI migration (rename + phases 0–2 + demo path)

**Commits:**
- `ef28f91 refactor(frontend): rename design-system module to maya-kit`
- `22879ca docs: maya-kit-over-MUI migration plan (Option B locked, in progress)`
- `5f4aff7 feat(maya-kit): Phase 0 — MUI foundation + brand theme (ADR-020)`
- `c7a041e feat(maya-kit): Phase 1 — kit components over MUI (ADR-020)`
- `1f65f4b feat(maya-kit): Phase 2 — nav system + AppShell (ADR-020)`
- `e100d35 feat(maya-kit): Phase 4-5 (demo path) — migrate dashboards + mentorship pages to MUI`
- `677cf73 docs: maya-kit migration progress (phases 0-2 + demo path done)`

**Trigger:** No component library existed (everything hand-rolled). User chose to
adopt **MUI Core** behind a single wrapper kit (`@bridgelyn/maya-kit`, renamed from
`design-system`) and go **full MUI (Option B — drop Tailwind from the app)**. See
ADR-020 + `docs/MAYA-KIT-MIGRATION.md`.

**Built (6 checkpoints, all pushed):**
- Renamed `design-system` → `maya-kit` (25 imports + tsconfig/vite/vitest/eslint).
- **Phase 0** — `@mui/material` + Emotion + `@mui/x-date-pickers`; brand
  `buildTheme(mode, typography)` (Bridgelyn palette/radii/type); `ThemeProvider` +
  `useColorMode` + `ThemeToggle` (light/dark + 3 typography themes: Sans/Serif/
  Rounded), localStorage-persisted, seeds from OS `prefers-color-scheme`.
- **Phase 1** — `Button`/`Field` rebuilt over MUI (same prop API, RHF intact) +
  `Spinner` + curated MUI primitives re-exported through the maya-kit barrel
  (single import surface — app never imports `@mui/material` directly).
- **Phase 2** — nav system: typed per-persona registry (`navConfig`) + `AppShell`
  (top `AppBar` + responsive left `Drawer`); `DashboardShell` rebuilt on it.
- **Phase 4–5 (demo path only)** — Student/Mentor dashboards + both mentorship
  pages fully migrated to MUI, so dark/light + typography switching visibly applies
  across the demo flow.

**Verified:** build, boundaries lint, 16 tests green; maya-kit stayed the
federation leaf (MUI/Emotion are external deps). Marketing site untouched (still
Tailwind + Framer Motion, out of scope per ADR-020).

**Notes for next session:** Remaining migration phases are mechanical page-by-page
conversions on top of the kit: Phase 3 (auth pages), rest of Phase 4 (Jo, ATS),
Phase 6 (recruiter/admin), Phase 7 (remove Tailwind from app). Non-migrated pages
render via Tailwind but don't theme to dark mode yet.

---

## Session 20 — maya-kit Phase 3: auth pages → MUI

**Commit:** _(this session)_ `feat(maya-kit): Phase 3 — auth pages to MUI (ADR-020)`

**Trigger:** Cold pickup — user asked to load session docs + plan, confirmed the
last hand-off, chose to continue with **Phase 3 (auth pages)** and to backfill the
missing SESSION-LOG entries for the maya-kit arc (Session 19 above).

**Built (auth-flow surface, all Tailwind removed → theme-aware):**
- **maya-kit:** `AuthShell` rebuilt on MUI (`Box`/`Paper`/`Typography`, palette-
  derived gradient — themes to dark mode); `Brand` rebuilt on MUI with a new
  `variant="theme"` default that follows the colour mode (explicit `dark`/`light`
  retained for the marketing nav/footer, which control their own background).
- **auth module:** `OAuthDivider` → MUI `Divider`; `LinkedInButton` (button +
  disabled notice) and `GoogleButton` (disabled notice; Google-rendered iframe
  container kept) → MUI `Button`/`Alert`/`Box`.
- **Pages:** Login, Verify email, LinkedIn callback (auth module) + Student
  register (student), Recruiter register (recruiter), Mentor apply (mentor) — all
  migrated to MUI (`Stack`/`Alert`/`Typography`/`Link`+RouterLink). Errors now
  render as `Alert severity="error"`.
- **Forms:** RHF + Zod preserved. `Field` already routes ref → `inputRef`; for
  Mentor apply's native `<select>` + `<textarea>` the raw maya-kit `TextField`
  primitive is used (select native, multiline) with RHF's `ref` destructured onto
  `inputRef`.

**Verified:** `npm run build` clean (type-check + bundle), `npm run lint` exit 0
(only the pre-existing boundaries deprecation warnings), 16/16 tests green. Grep
confirms zero `className=` (Tailwind) left in the migrated auth-flow files.

**Notes for next session — maya-kit remaining:** rest of Phase 4 (Jo + ATS pages),
Phase 6 (recruiter dashboard + admin, admin queue → DataGrid Community), Phase 7
(remove Tailwind from the app: config/`index.css`/classes + code-split MUI +
bundle budget + full dark/light + 320px + a11y QA). Bundle is ~287 KB gzip and
flags the 500 KB chunk warning — Phase 7 code-splitting addresses it.

---

## Session 21 — maya-kit Phase 4 (rest): Jo + ATS pages → MUI

**Commit:** _(this session)_ `feat(maya-kit): Phase 4 — Jo + ATS pages to MUI (ADR-020)`

**Trigger:** Continuation of the maya-kit migration after Phase 3 (auth pages).
User said "go ahead" → pushed Phase 3, then migrated the remaining Phase 4 student
pages (Jo + ATS), the last student-facing surface still on Tailwind.

**Built (full MUI, theme-aware):**
- **`JoPage`** — two-column `Grid` (sticky form card + results). Roadmap + skill-gap
  forms keep RHF + Zod; multiline inputs use the maya-kit `TextField` primitive
  with RHF's `ref` routed to `inputRef`. Results rebuilt as `Card`/`Chip`/`Alert`
  (milestones, gaps, strengths); "Mock response" badge → `Chip` + `Tooltip`.
- **`ATSPage`** — sticky form card with target role + résumé upload via MUI
  `TextField type="file"` (accept filter via `slotProps.htmlInput`). Score tiles
  rebuilt as palette-coloured `Card`s (primary/secondary/warning/error,
  `contrastText`), 2-up on mobile / 4-up on lg. Sections + missing-skills →
  `Chip`s; errors → `Alert`.

**Verified:** `npm run build` clean, `npm run lint` exit 0, 16/16 tests green; grep
confirms no `className=` left in `JoPage`/`ATSPage`. CSS bundle shrank (~25.7 KB)
as Tailwind usage drops.

**Notes for next session — maya-kit remaining:** Phase 6 (recruiter dashboard +
admin pages; admin queue → MUI DataGrid Community), Phase 7 (remove Tailwind from
the app entirely: config/`index.css`/residual classes in non-migrated spots +
code-split MUI per route + bundle budget + full dark/light + 320px + a11y QA). JS
bundle ~286 KB gzip still trips the 500 KB chunk warning — Phase 7 code-splitting
addresses it.

---

## Session 22 — maya-kit Phase 6 + 7: finish app migration, code-split, dark-mode fix

**Commit:** _(this session)_ `feat(maya-kit): Phase 6+7 — finish app migration, code-split, fix dark mode (ADR-020)`

**Trigger:** User: "continue on the remaining phases of maya kit. test the
experience and confirm."

**Found / Built:**
- **Phase 6 (recruiter + admin) — already done.** `RecruiterDashboard`,
  `AdminDashboard`, `MentorPendingPage` are stubs on `DashboardShell` (already
  MUI) with zero Tailwind. The admin verification-queue DataGrid is a future
  Phase 5 feature, not a current page — nothing to migrate.
- **Phase 7 (the unblocked parts):**
  - `ProtectedRoute` loading state → MUI `Spinner` (last stray app Tailwind).
  - **Route-based code splitting** in `app/App.tsx`: marketing + each persona
    barrel (`student`/`mentor`/`recruiter`/`admin`) lazy-loaded behind `Suspense`
    (auth stays eager — `main.tsx` imports its store/ThemeProvider). framer-motion
    now rides the marketing chunk instead of loading eagerly.
  - **Vendor chunk splitting** in `vite.config.ts` (`manualChunks`): long-lived
    cacheable `vendor-react` + `vendor-mui`. Cleared the 500 KB chunk warning.

**Fixed (real bug, caught by browser testing):** dark mode didn't reach the page
body — a Tailwind `body { @apply bg-slate-50 text-slate-900 }` base rule in
`app/index.css` overrode MUI `CssBaseline` (`StyledEngineProvider injectFirst`
puts MUI styles first, so the later Tailwind rule won). Removed the hardcoded
bg/text; body bg + colour are now owned by `CssBaseline` and follow the colour
mode. MUI components had themed correctly all along (Paper went dark); only the
body was stuck light.

**Tested (the experience):** started the Vite dev server and drove the cached
Playwright Chromium (transient `npx`, no repo deps added) across `/`, `/login`,
`/register/student`, `/register/recruiter`, `/apply/mentor`, `/verify-email` in
**both light + dark at 375 px**: all render, body bg switches correctly
(light `#F8FAFC` ↔ dark `#06121E`), surfaces/forms theme, zero console errors.
Visual check of dark login + dark mentor-apply (native select + multiline
textareas) confirmed polished, on-brand output.

**Verified:** `npm run build` clean (no chunk warning), `npm run lint` exit 0,
16/16 tests green.

**Notes for next session:**
- The **entire authenticated app is now MUI + theme-aware.** maya-kit migration is
  functionally complete except the one **blocked** item: full Tailwind removal,
  which waits on **marketing → SSR** (marketing + `Marquee`/`Section`/`useMouseGlow`
  stay Tailwind until then — ADR-020 §9).
- Bundle on app entry ≈ 264 KB gz (index 92 + vendor-react 80 + vendor-mui 92),
  under the 300 KB app-page budget; marketing landing adds its own ~17 KB chunk.
- Playwright is **not** a project dep — the smoke used the OS-cached browser via a
  one-off `npx`. If we want this in CI, wire `@playwright/test` properly (the web
  testing rules call for it) as a separate task.

---

## Session 23 — Phase 3 complete: reviews/endorsements + reminders + no-show

**Commit:** _(this session)_ `feat(mentorship): reviews + endorsements + reminders + no-show (Phase 3 complete)`

**Trigger:** After bringing the full stack back up (Colima + Postgres/Redis +
Django + Vite), user: "lets close the remaining phase3."

**Built (backend, `apps/mentorship/`):**
- **Reviews + endorsements (F-MNT-06/07):** `SessionReview` (one per completed
  session; `review_rating_range` check) + `MentorEndorsement` (unique per
  mentor/endorser/skill). `reviews.py` service: `submit_review` (validates actor +
  completed state + dedupe, then `recompute_average_rating` via `Avg`) and
  `add_endorsement` (idempotent). Emits `session.reviewed` / `mentor.endorsed`
  (new event types). API: `POST sessions/<id>/review/`,
  `GET mentors/<id>/reviews/`, `POST mentors/<id>/endorse/`,
  `GET mentors/<id>/endorsements/`.
- **Reminders + no-show (`reminders.py` + `tasks.py`):** idempotent sweeps run
  from Celery beat. `send_session_reminders` emits `notification.requested` 24h
  and 1h before a confirmed session (new `reminder_24h_sent_at`/`reminder_1h_sent_at`
  fields make it fire-once). `flag_no_show_sessions` auto-flags confirmed sessions
  past end + grace (`MENTORSHIP_NO_SHOW_GRACE_HOURS`, default 2h). Beat entries
  added (reminders 5 min, no-show 15 min). ADR-005 philosophy: no external keys
  needed — events land on the bus; the notifications satellite consumes later.
- Migration `0002`.

**Built (frontend):** `mentorshipApi.submitReview` / `mentorReviews` + `SessionReview`
type; a `ReviewControl` (MUI `Rating` + comment) on completed sessions in the
student `MentorshipPage`; added `Rating` to the maya-kit primitives barrel.

**Verified:** backend **177 tests** (was 156; +17 reviews/reminders/no-show),
coverage gate held, no migration drift, ruff clean on new files. Frontend build /
lint / 16 tests green. **Live HTTP end-to-end** (demo users on the running stack):
browse (rating 0.00) → book → confirm (Daily.co mock room) → complete → review 5★
→ **rating recomputed 5.00** → duplicate review & endorse both 409; bus shows
`session.reviewed`/`mentor.endorsed`/`session.attended`; no-show sweep flagged a
stale confirmed session live.

**Notes for next session:**
- **Phase 3 is done.** Next is **Phase 3.5 — Engagement layer** (feed, showcase,
  gamification, notifications, realtime). `notification.requested` +
  `session.*` events are already emitting → consumers have a backbone.
- Pre-existing quirk noticed (not Phase 3): `MentorBrowseSerializer` `full_name`
  is absent from the browse payload when the mentor has no name set — worth a look
  when touching mentor profiles, but unrelated to this work.
- Stack left running: Colima + Postgres/Redis + Django :8000 + Vite :5173. Demo
  users `student@demo.test` / `mentor@demo.test` / `demopass1234`.

---

## Session 24 — Phase 3.5 start: gamification (event-driven XP + leaderboard)

**Commit:** _(this session)_ `feat(gamification): event-driven XP + leaderboard (Phase 3.5)`

**Trigger:** User: "please do a checkpoint and start on phase 3.5." Phase 3 was
already the checkpoint (`aa18856`, pushed). Started Phase 3.5 with gamification —
the right opener: in-core (no new satellite), consumes events already flowing on
the bus, exercises the existing consumer scaffold, delivers a visible slice.

**Built (backend, `apps/gamification/`):**
- `XPProfile` (denormalised total/level → leaderboard is one ordered read) +
  `XPAward` ledger (unique per (user, event_id), so at-least-once redelivery
  never double-counts). `levels.py` cumulative threshold table.
- `service.award_xp` — idempotent on event_id; atomically bumps total + recomputes
  level under `select_for_update`. `rank_for` for a user's standing.
- `handlers.py` — `@handler(session.attended)` (mentor +50 / student +30) and
  `@handler(session.reviewed)` (student +10); resolves MentorProfile→user in-core.
  `apps/events/handlers.py` aggregator imports them so `run_event_consumer` (group
  `gamification`) registers them.
- API: `GET /api/gamification/leaderboard/` (top 20) + `/me/` (xp, level, rank,
  xp-to-next, recent awards). Registered app + URL include.

**Built (frontend, new `@bridgelyn/gamification` feature module):**
- API client (`leaderboard`, `me`) + types; `XPTile` (dashboard summary with
  `LinearProgress`) + `LeaderboardPage` (medals/avatars/level chips on
  `DashboardShell`). Added `Rating`/`LinearProgress` to maya-kit primitives.
- Wired the module per the federation checklist: aliases in tsconfig/vite/vitest,
  eslint elements + dependency rule (feature module: shared-types/maya-kit/auth;
  student + mentor may consume it), barrel + smoke test. Lazy `/leaderboard` route
  (all authed roles) + XPTile & leaderboard tile on the student dashboard.

**Verified:** backend **195 tests** (+18), coverage gate held, no drift, ruff
clean (only the 2 pre-existing base.py E501s). Frontend build/lint/**17 tests**.
**Live integration:** relayed 8 outbox events → ran the consumer → mentor +50 /
student +40 XP (attended + review), idempotent on event_id. **Live UI** (Playwright,
dark, 390px): login → dashboard XPTile shows "40 XP" → `/leaderboard` lists both
users with medals; no console errors.

**Notes for next session — Phase 3.5 remaining:**
- **Notifications satellite (FastAPI)** is the natural next increment — the
  mentorship reminders + no-show sweeps already emit `notification.requested`
  events with `recipient_user_ids`; a consumer just needs to fan them out
  (in-app + email console/SMTP). Mirror the AI satellite layout (`services/ai/`).
- Then Community Feed (satellite), Student Showcase (core), Realtime gateway.
- To run the in-core consumer in dev: `python manage.py run_event_consumer
  --group gamification --consumer w1` (needs the relay running — celery beat or a
  manual `relay_pending_events()` — to move outbox → stream first).
- Pre-existing `MentorBrowseSerializer`/leaderboard `full_name` is "" when a user
  has no name (avatars show "?") — cosmetic; set names or fix the serializer later.

---

## Session 25 — Phase 3.5 complete: notifications, feed, showcase, realtime gateway

**Commits (this session):**
- `547303f feat(notifications): in-app notifications + bus consumer + bell`
- `3367d21 feat(feed): community feed — posts/likes/reposts + XP loop`
- `39bba52 feat(showcase): student showcase — portfolio projects`
- _(this)_ `feat(realtime): ASGI websocket gateway + docs (Phase 3.5 complete)`

**Trigger:** User: "yes complete phase 3.5 completely and run all the necessary tests."

**Decision (ADR-021):** engagement features built **in-core** as bounded Django
apps + bus consumers (consistent with gamification + ADR-014's extract-when-proven
rule); **realtime extracted as an ASGI satellite** (the one genuine ASGI fit —
websockets don't belong in the WSGI core). Feed/notifications physical extraction
to FastAPI satellites deferred until load justifies.

**Built:**
- **Notifications** (`apps/notifications/`): `Notification` (idempotent per
  recipient/event); `@handler(notification.requested)` fan-out (in-app + console
  email) + `@handler(session.reviewed)` → mentor; list/unread-count/read/read-all
  API. FE `@bridgelyn/notifications`: bell (badge, 30s poll + realtime push) +
  `/notifications`; bell on student + mentor dashboards. 7 tests.
- **Feed** (`apps/feed/`): `Post` + `PostLike`; create/like/repost services emit
  `post.created`/`post.liked`/`post.reposted`; cursor pagination; `liked_by_me`.
  Gamification loop closed: `post.created` +15, `post.liked` author +2 (skips
  self-like). FE `@bridgelyn/feed`: `/feed` composer + like/repost + load-more.
  6 feed + 2 gamification tests.
- **Showcase** (`apps/showcase/`): `ShowcaseProject` owner CRUD + public list. FE
  `@bridgelyn/showcase`: `/student/showcase`. 5 tests.
- **Realtime** (`services/realtime/`): FastAPI ASGI ws gateway — verifies the
  core's SimpleJWT access token, consumes the bus, pushes `notification.requested`
  to connected users' sockets. In-memory connection hub; `/healthz`+`/readyz`;
  Dockerfile, README, `.env.example`, `realtime` compose profile (:8200). FE
  `useRealtime` hook bumps the bell on push (polling fallback). 7 tests.

**Verified (all suites):** backend **215** tests (no migration drift, ruff clean
on new apps), realtime service **7** tests, frontend build + lint (boundaries clean
for 4 new modules) + **20** tests. Live earlier this session: bus relay → in-core
consumers award XP + create notifications.

**Notes for next session:**
- **Phase 3.5 done → next is Phase 4 (Opportunities & Verification):** jobs board +
  applications, recruiter AI screening (AI satellite), identity/professional
  verification, Projects/Initiatives hub. S3/R2 storage already wired (2.9).
- Run the realtime gateway: `docker compose --env-file ../../.env --profile
  realtime up -d` (set `REALTIME_JWT_SECRET` = core `SECRET_KEY`); or
  `cd services/realtime && uvicorn app.main:app --port 8200`. Frontend honours
  `VITE_REALTIME_URL` (default `ws://localhost:8200`).
- In-core consumers run via `python manage.py run_event_consumer --group <g>` —
  one group can host all handlers; needs the relay (beat or manual) feeding the
  stream.
- Carryover quirk: `full_name` is "" for users without a name (avatars show "?").

---

## Session 26 — Phase 4 start: jobs board (post/apply/pipeline)

**Commit:** _(this session)_ `feat(jobs): jobs board — post/apply/pipeline + notifications (Phase 4)`

**Trigger:** User: "Start phase 4." Began with the jobs board — the centrepiece
that gives the recruiter persona real functionality.

**Built (backend, `apps/jobs/`):**
- `Job` (company/recruiter, type/mode/skills/min-exp) + `JobApplication` (one per
  job/applicant, status pipeline applied→screening→shortlisted→rejected→hired,
  `ai_score`/`ai_summary` slot for Phase-4 AI screening).
- `service`: `post_job` / `apply_to_job` (guards closed + duplicate) /
  `set_application_status`; each emits a bus event (`job.posted`,
  `job.application_submitted`, `job.application_status_changed` — new types).
- Notifications consume them: recruiter notified on new application, applicant on
  status change (handlers in `apps/notifications/handlers.py`).
- API: browse (skill/type filter) + recruiter post / mine / applicants / status,
  student apply / my-applications. Role-gated. 11 tests.
- `seed_demo` extended: `recruiter@demo.test` + DemoCo + 2 open jobs.

**Built (frontend, new `@bridgelyn/jobs` module):**
- api client + `JobsBoardPage` (browse/filter/apply), `MyApplicationsPage`
  (student tracking), `RecruiterJobsPage` (post + pipeline w/ status dropdowns).
  Wired aliases/eslint/barrel/smoke test; routes `/jobs`, `/student/applications`,
  `/recruiter/jobs`; student dashboard tiles; **recruiter dashboard rebuilt** with
  real tiles + notification bell.

**Verified:** backend **226** tests (+11), no drift, ruff clean. Frontend build/
lint/**21** tests. **Live HTTP** (3 demo personas): browse → apply → dup 409 →
my-applications → recruiter applicants → set status; consumer fan-out created
recruiter "New job application" + student "Application update" notifications.

**Notes for next session — Phase 4 remaining:**
- **Recruiter AI screening:** score an application against the job via the AI seam
  (`core/ai/service.py`, mock fallback) → fill `JobApplication.ai_score`/
  `ai_summary`; recruiter-triggered endpoint. The slot fields already exist.
- **Verification:** professional/identity verification request + admin decision
  gate (event types `verification.requested`/`verification.decided` already
  registered); identity docs to S3/R2 (wired in 2.9).
- **Projects/Initiatives Hub.**
- Demo: `recruiter@demo.test` / `demopass1234`; DemoCo has 2 open jobs.

---

## Session 27 — Phase 4: recruiter AI screening + app-wide name fix

**Commit:** _(this session)_ `feat(jobs): recruiter AI screening + fix User.get_full_name (Phase 4)`

**Trigger:** User: "checkpoint now and continue on ai screening."

**Built (`apps/jobs/screening.py`):**
- `ScreeningPayload` (score 0-100, summary, strengths, concerns, recommendation).
- `screen_application` scores a candidate against the job via the model-agnostic
  AI seam (`core/ai.complete_structured`, ADR-005) with a **skill-overlap mock
  factory** so it's always demoable + deterministic with no provider key. Persists
  to `JobApplication.ai_score`/`ai_summary` + new `ai_details` JSONField (0002).
- Recruiter endpoint `POST /jobs/applications/<id>/screen/` (company-scoped 404).
- Frontend: `jobsApi.screen` + "Screen with AI" button + AI fit/recommendation
  chips + summary in `RecruiterJobsPage`. 3 tests.

**Fixed (root cause of a long-standing quirk):** the custom `User`
(`AbstractBaseUser`) had a `full_name` field but **no `get_full_name()` method**,
yet serializers across the app reference `source="user.get_full_name"` — so names
came back empty (avatars "?", "Bridgelyn member" fallbacks) in leaderboard, feed,
showcase, jobs, mentor browse. Added `get_full_name()`/`get_short_name()` to
`User`; names now render everywhere. (No migration — methods, not fields.)

**Verified:** backend **229** tests (+3), no drift, ruff clean on jobs. Frontend
build/lint/**21** tests. **Live:** recruiter screened an applicant → ai_score 50,
recommendation "pass", mock mode, skill-gap summary; applicant now shows real name
("Rahul Menon").

**Notes for next session — Phase 4 remaining:**
- **Verification** — professional/identity verification request + admin decision
  gate (event types `verification.requested`/`verification.decided` registered);
  identity docs → S3/R2 (wired in 2.9). Likely a new `apps/verification/`.
- **Projects/Initiatives Hub.**
- Pre-existing ruff in `apps/accounts/models.py` (DJ008/UP037 at lines 118-197) is
  unrelated tech debt (not CI-gated) — left untouched.

---

## Session 28 — Phase 4 complete: verification + Projects/Initiatives Hub

**Commit:** _(this session)_ `feat(verification,initiatives): finish Phase 4 — verification + initiatives hub`

**Trigger:** User: "complete all the remaining items of phase 4."

**Built — Verification (`apps/verification/`):**
- `VerificationRequest` (kind professional/identity/skill/project; one *pending*
  per user/kind/subject via conditional unique). `service.request_verification` /
  `decide` emit `verification.requested`/`verification.decided`; notifications
  consume the decision → tell the requester. Approved kinds become **badges**.
- API: request/list own + badges (user); admin queue + decide (Super Admin).
  FE `@bridgelyn/verification` (VerificationPage + AdminVerificationPage);
  **admin dashboard rebuilt** with the queue tile + bell. `document_url` ready for
  S3/R2 (ADR-017). 8 tests.

**Built — Projects/Initiatives Hub (`apps/initiatives/`):**
- `Initiative` (open project/initiative + `looking_for`) + `InitiativeInterest`
  (one per user; bumps `interest_count`, notifies owner via `notification.requested`).
  API: browse/create/mine + express interest + owner sees interests. FE
  `@bridgelyn/initiatives` (InitiativesPage) + student dashboard tile. 6 tests.

**Verified:** backend **243** tests (+14), no drift, ruff clean on new apps.
Frontend build/lint/**23** tests. (Phase-4 jobs + AI screening from sessions 26–27
already live-verified.)

**Notes for next session:**
- **Phase 4 done → next is Phase 5 (Discovery & Intelligence):** talent search
  (Postgres FTS), profile-view analytics ("who viewed you" — `profile.viewed`
  event already registered), Assessment Center (Big Five / IPIP-NEO), newsroom +
  media intelligence (AI satellite).
- Student dashboard now has 9 tiles (Jo, ATS, mentors, feed, showcase, jobs, my
  applications, get verified, initiatives, leaderboard) — consider grouping/IA
  cleanup when Phase 5 adds more.
- Pre-existing ruff in `apps/accounts/models.py` (DJ008/UP037) still untouched.

---

## Session 29 — Phase 5 start: talent search + "who viewed you"

**Commit:** _(this session)_ `feat(discovery): talent search + profile-view analytics (Phase 5)`

**Trigger:** User: "Start phase 5." Began with the paired increment 1+2 — talent
search emits the `profile.viewed` event that the analytics half consumes.

**Built (`apps/discovery/`):**
- **Talent search:** Postgres FTS (`SearchVector`/`SearchQuery`/`SearchRank` over
  name [weight A] + institution [weight B], `websearch` query) + structured
  filters (skill `contains`, domain `contains`, verified-only via approved
  `VerificationRequest`). Recruiter-only `GET /discovery/candidates/?q=&skill=&domain=&verified=`.
  Added `django.contrib.postgres` to INSTALLED_APPS.
- **Profile-view analytics:** `ProfileView` (unique per viewer/viewed/day).
  `GET /discovery/candidates/<id>/` returns the candidate **and** records a view
  (synchronously, so "who viewed you" works without a running consumer) + emits
  `profile.viewed` for the bus. `GET /discovery/profile-views/` → total + recent
  viewers (name + role). `CandidateSerializer` includes approved verification badges.
- FE `@bridgelyn/discovery`: `TalentSearchPage` (recruiter; q + skill + verified
  toggle, result cards w/ skills + badges; clicking records a view) + `ProfileViewsCard`
  (student dashboard). Recruiter "Find talent" tile; student dashboard now shows
  XP + who-viewed-you side by side. Added `Switch`/`FormControlLabel` to primitives.
- `seed_demo` now creates a `StudentProfile` (IIT Bombay, python/django/react) so
  search has data.

**Verified:** backend **252** tests (+9), no drift, ruff clean. Frontend build/
lint/**24** tests. **Live:** recruiter search by skill (1 hit) + FTS by institution
("Bombay") → view candidate (records view) → student "who viewed me" shows
total=1, viewer=recruiter.

**Notes for next session — Phase 5 remaining:**
- **Assessment Center (Big Five / OCEAN):** open IPIP-NEO item bank → questionnaire
  → deterministic scoring (no AI) → personality profile + badge. Self-contained;
  likely `apps/assessments/`.
- **Newsroom:** AI-generated stories via the `core/ai` seam (mock fallback) +
  Celery-beat periodic generation. `apps/newsroom/`.
- **Media intelligence:** deferred (its own AI-satellite effort).
- Talent search `q` ranks name + institution; skills are filter-only (skill chip)
  — fine for MVP; revisit if free-text-over-skills is wanted (needs a skills tsvector).

---

## Session 30 — Phase 5: Assessment Center (Big Five / Mini-IPIP)

**Commit:** _(this session)_ `feat(assessments): Big Five assessment center (Phase 5)`

**Trigger:** Continued Phase 5 after discovery — user said yes to the Assessment
Center next.

**Built (`apps/assessments/`):**
- 20-item **Mini-IPIP** item bank (`items.py`, open-licensed IPIP, 4 items/trait
  with reverse-keyed flags). `service.score_responses` — deterministic, no AI:
  reverse items scored 6−r, each trait summed (4–20) and normalised 0–100.
- `AssessmentResult` (latest per user = active profile). API: `items/` (trait +
  reverse hidden so answers aren't biased), `submit/`, `me/`.
- FE `@bridgelyn/assessments`: `AssessmentPage` — Likert (1–5 ToggleButtonGroup)
  questionnaire with progress, OCEAN result bars, retake. Student dashboard tile.
  Added `ToggleButton`/`ToggleButtonGroup` to maya-kit primitives.

**Verified:** backend **260** tests (+8), no drift, ruff clean. Frontend build/
lint/**25** tests. **Live:** 20 items fetched → submit all-neutral → all traits
score 50 (correct midpoint) → `me` returns latest.

**Notes for next session — Phase 5 remaining:**
- **Newsroom** — AI-generated career/industry stories via the `core/ai` seam
  (mock fallback) + Celery-beat periodic generation. Likely `apps/newsroom/`;
  mirrors the Jo/ATS/screening pattern.
- **Media intelligence** — deferred (own AI-satellite effort).
- After Newsroom, Phase 5 is done → Phase 6 (Community & Support: events,
  well-being, escalation/support, community links).

---

## Session 31 — Phase 5 complete: Newsroom (AI-generated stories)

**Commit:** _(this session)_ `feat(newsroom): AI-generated career stories (Phase 5 complete)`

**Trigger:** Finished Phase 5 — user said yes to the Newsroom.

**Built (`apps/newsroom/`):**
- `NewsStory` (title/summary/body/key_takeaways/category, `mocked` flag).
  `generation.generate_story` via the `core/ai` seam (`NewsStoryPayload` +
  deterministic mock factory → always populated, ADR-005).
  `generate_default_stories` (one per category) wired to a **Celery-beat daily**
  schedule + an admin-only `POST /newsroom/generate/` for on-demand.
- API: list (category filter) + detail. FE `@bridgelyn/newsroom` `NewsroomPage`
  (category chips, expandable body + key takeaways) + student tile. 5 tests.

**Verified:** backend **265** tests (+5), no drift, ruff clean. Frontend build/
lint/**26** tests. **Live:** generated 4 default stories (mock) → newsroom API
returns 4.

**Phase 5 is complete** (talent search + profile-view analytics + assessment
center + newsroom). Trimmed the stale "Next pickup point" in ROADMAP.

**Notes for next session:**
- **Next is Phase 6 — Community & Support:** events/conferences (registration,
  LiveHighway), well-being (EmotionalSupport), support/escalation
  (EscalationMatrix, QueryPortal), community links + fireside chat.
- **Deferred:** media intelligence (Phase 5 tail, own AI-satellite effort);
  feed/notifications satellite extraction; maya-kit Tailwind removal (marketing →
  SSR); Postgres read replica.
- The app now has 13 frontend feature modules. Student dashboard tile count is
  high (~11) — worth IA grouping in a future polish pass.

---

## Session 32 — Phase 6 start: Events & Conferences

**Commit:** _(this session)_ `feat(conferences): events & conferences (Phase 6)`

**Trigger:** User: "checkpoint and start" → began Phase 6 (Community & Support)
with the most concrete piece, events/conferences.

**Built (`apps/conferences/`):**
- `Event` (conference/workshop/fireside/meetup; online/in-person; capacity;
  denormalised `registration_count`) + `EventRegistration` (one per user).
  `service.register` guards published/past/full/duplicate under a row lock;
  notifies the host via `notification.requested`. `cancel_registration`.
- API: browse upcoming (category filter) + host (create) + register/cancel +
  my-registrations + attendees (host-only). FE `@bridgelyn/conferences`
  `EventsPage` (browse/register + collapsible host form) + student tile.
  Fireside chat is an event category. 8 tests; seed adds a demo fireside event.

**Verified:** backend **273** tests (+8), no drift, ruff clean. Frontend build/
lint/**27** tests. **Live:** browse (1) → register → dup 409 → my-registrations
(1) → host sees attendee (1).

**Notes for next session — Phase 6 remaining:**
- **Support & escalation + well-being:** likely one `apps/support/` —
  `SupportTicket`/query (category, priority/escalation level, status pipeline),
  user query portal + staff/admin queue + responses; a confidential well-being
  "reach out" can be a ticket category. Notifications on status change.
- **Community links:** a curated link directory (admin-managed) — light.
- Then Phase 6 done → **Phase 7 — Payments** (the deliberately-last phase:
  Razorpay/Stripe, student premium, mentor payouts, recruiter B2B).
- Student dashboard tile count keeps growing (~12) — IA grouping pass overdue.

---

## Session 33 — Phase 6 complete: support/escalation + community links; payments dropped

**Commit:** _(this session)_ `feat(support,community): query portal + community links — Phase 6 complete`

**Trigger:** "complete phase 6" + a product decision: **don't build payments** —
B2B, pricing handled outside the product for v1.

**Built — Support & escalation + well-being (`apps/support/`):**
- `SupportTicket` (category incl. confidential **well-being**; priority =
  escalation level; status pipeline open→in_progress→resolved→closed; assignee) +
  `TicketMessage` thread. `service`: create (with first message), add_message
  (staff reply notifies requester via the bus), set_status (notifies). API: query
  portal (create/list/detail/reply) + Super-Admin queue/status; owner-or-staff
  access on threads. FE `@bridgelyn/support` (`SupportPage` portal +
  `AdminSupportPage` queue, shared `TicketThread` chat). Student + admin tiles.
  8 tests.

**Built — Community links (`apps/community/`):**
- `CommunityLink` admin-managed directory (category-filterable). API: public list
  + admin CRUD. FE `@bridgelyn/community` `CommunityLinksPage` + student tile;
  seeded 4 links. 4 tests.

**Decision (ADR-022):** **Payments (Phase 7) dropped for v1** — B2B, billing
sales-led/outside the product. Supersedes ADR-012. Domain seams (`Company.plan`,
etc.) kept for a future self-serve billing layer. ROADMAP Phase 7 marked ⛔.

**Verified:** backend **285** tests (+12), no drift, ruff clean. Frontend build/
lint/**29** tests. **Live:** create ticket → admin queue → staff reply →
resolved; community links return 4.

**Notes for next session — the functional roadmap (Phases 1→6) is complete.**
What remains is **hardening / launch readiness**, not new feature phases:
- Pre-launch (from "Open items"): CSP enforcement (django-csp), top-level React
  `ErrorBoundary`, real SMTP email backend, dashboard IA grouping (student tile
  count is high), broader Playwright E2E.
- Deferred infra: feed/notifications → FastAPI satellites (load-driven), maya-kit
  full Tailwind removal (marketing → SSR), Postgres read replica, media
  intelligence (AI satellite).
- Hosting: Render/Fly.io recommended (managed PG+Redis, separate processes for
  core/ai/realtime/worker/beat/consumer; static frontend on CDN; media on R2).

---

## Session 34 — Dashboard → metrics + tasks; modules moved to left nav

**Commit:** _(this session)_ `refactor(frontend): nav-driven IA — dashboard is metrics + tasks, modules in left nav`

**Trigger:** User: the dashboard was a wall of module tiles. Move modules into the
left nav; make the dashboard show performance metrics + pending tasks.

**Changed (frontend only, no backend):**
- **`maya-kit/nav/navConfig.ts`** — `NavItem` gained a `section` field; full
  per-persona nav with every real route, grouped (student: Overview / Grow /
  Opportunities / Connect / More; mentor/recruiter/admin similar). Dropped the
  stale `soon` placeholders.
- **`maya-kit/nav/AppShell.tsx`** — render section subheaders (grouped nav),
  tighter list rows; `ListItemText` uses `slotProps` (MUI version) .
- **`student/StudentDashboard.tsx`** — rebuilt: was a tile launcher, now
  **metrics** (Level/XP, leaderboard Rank, Profile views, active Applications) +
  XP progress bar + a **"Needs your attention"** task list derived live from the
  feature APIs (upcoming sessions, shortlisted apps, unread notifications, untaken
  assessment) via `Promise.allSettled`. Keeps the notification bell.

**Verified:** frontend build/lint/**29** tests green; live screenshot confirms the
grouped left nav + metrics/tasks dashboard in dark mode.

**Notes:**
- Mentor/recruiter/admin dashboards still use their (smaller) tile layout — could
  get the same metrics+tasks treatment later, but their tile counts are small so
  it's lower priority.
- Dev-only noise: the running realtime gateway rejected the ws (403) because it
  was started with a different secret than the current backend `SECRET_KEY`; the
  bell falls back to polling. Restart `services/realtime` with
  `REALTIME_JWT_SECRET` = backend SECRET_KEY to silence it.

---

## Session 35 — Production deploy plan + GitHub Actions CD (test-gated) + full verification

**Trigger:** User: deploy the whole app to cloud (settled on GCP after DO granted
only $5, not $200), single VM, true CD on every GitHub push, **data portable** for
later split into microservices / managed DB/Redis. Then: "start the app, make sure
testing is on point and all flows work, and tests run during each build."

**Built (deploy infra, ADR-023):**
- `infra/docker/docker-compose.prod.yml` — full stack (caddy, frontend, core, ai,
  realtime, worker, beat, consumer, postgres, redis + migrate one-shot) from GHCR
  images; Redis `--maxmemory-policy noeviction`; realtime pinned to 1 instance.
- `infra/docker/caddy/Caddyfile` — auto-TLS; `bridgelyn.in`→SPA, `api.bridgelyn.in`
  →core + `/ws`→realtime + `/static`→volume.
- `frontend/Dockerfile` + `nginx.conf` — Vite build → nginx SPA image (VITE_* via
  build-args).
- `infra/docker/.env.prod.example` — all deps env-driven (portability).
- `.github/workflows/deploy.yml` — push `main` → **test (calls ci.yml) → build 4
  images → GHCR → SSH deploy**. Refactored `ci.yml` to `workflow_call` (dropped
  redundant `push:main`) so **tests gate every deploy**.
- `scripts/backup-db.sh` — nightly portable `pg_dump` → gzip → optional offsite.
- `docs/DEPLOYMENT.md` (provisioning + **migration playbook**), `docs/TESTING.md`.
- Cross-subdomain auth: env-driven `AUTH_COOKIE_DOMAIN`/`CSRF_COOKIE_DOMAIN`/
  `SESSION_COOKIE_DOMAIN` (`apps/accounts/authentication.py` + `base.py`).
- `.gitignore`: **`.env.prod` was not previously ignored** — fixed (secret-leak).

**Verified (live, this session):** brought up Postgres+Redis; **backend 285 passed,
91.68% cov** (gate ≥80%); **frontend lint clean + 29 tests + prod build clean**;
**AI satellite 4 passed; realtime 7 passed** (325 total). Booted the API + seeded
demo; live HTTP smoke: `/healthz` 200, `/readyz` db/cache/event_bus ok, student
login cookie flow → `/api/auth/me` (Rahul Menon), authenticated reads
(gamification/notifications/mentors/jobs/newsroom) all 200, unauth → 401.

**Notes for next session:**
- Nothing committed to `main`; landed on branch `deploy/gcp-vm-cd` for review.
- To activate CD: provision VM + DNS, set GitHub secrets (`VM_HOST`/`VM_USER`/
  `VM_SSH_KEY`/`GHCR_PAT`) + vars (`VITE_*`), create `.env.prod` on the VM, push.
- Pre-launch blockers unchanged: **SMTP** (console-only) and **CSP** (django-csp).
- Verify on first deploy whether `USE_S3` routes *staticfiles* to R2 (signed URLs)
  vs the Caddy-served volume — admin/swagger CSS either way; flagged in DEPLOYMENT.md.

**UPDATE — went fully LIVE this same session (deploy executed, not just planned):**
- Merged `deploy/gcp-vm-cd` → `main`; follow-up fixes committed (`ac73f6b`,
  `7c0de4a`, `20c8b69`): `prod.py` `SECURE_REDIRECT_EXEMPT` for `^healthz$`/
  `^readyz$` (SSL-redirect was 302'ing internal health probes → never healthy),
  `worker`/`beat`/`consumer` `healthcheck: disable` (celery containers inherited
  core's HTTP probe → false unhealthy), `infra/terraform/` (VM) + `dns.tf` (Cloud DNS).
- Provisioned GCP via Terraform: project `bridgelyn`, billing linked to the $300
  trial account, e2-standard-2 in `asia-south1`, static IP **34.14.178.152**,
  firewall (22/80/443), Docker via startup script. Cloud DNS zone `bridgelyn.in`
  + 3 A-records; **Hostinger NS delegated** to Google nameservers (propagated).
- First deploy done **manually** (VM tar-copied, 4 images built on the VM as
  `:local`, `.env.prod` written on the VM with VM-generated secrets, verify-first).
- **Live + verified over HTTPS:** Caddy issued production Let's Encrypt certs for
  all 3 hostnames; `https://bridgelyn.in` serves the SPA, `https://api.bridgelyn.in/readyz`
  ok (db/cache/event_bus), HTTP→HTTPS 308, login → cross-subdomain cookie →
  `/api/auth/me` 200 ("Rahul Menon"). All 10 services healthy/up.
- Operational details (SSH, operate commands, pending) → `ENVIRONMENT.md`
  "Production (GCP) — LIVE".
- **Still pending:** real secrets (R2/SMTP/OAuth) in `.env.prod`, CSP enforcement,
  auto-CD wiring (convert VM to git checkout + set GitHub deploy secrets).

## Session 36 — Design language: Evergreen palette, Talent Passport, faces

**Commit:** 1396c9d feat: Evergreen palette, Talent Passport and illustrated faces
(branch `design/proof`, on top of f2cc68b, the superseded navy pass)

**Trigger:** Founder rejected the yellow/white and navy/blue/teal passes; asked
for an original premium language from the Stripe/Linear/Sana/Coursera/Brilliant
benchmarks, then "a fresh new colour scheme", better fonts and caricature faces.

**Built / Decided / Fixed:**
- ADR-024 (superseded) and ADR-025: role-named tokens, Evergreen palette,
  Plus Jakarta Sans, self-hosted fonts, Talent Passport components, faces.
- maya-kit: PassportCard, Stamp, RouteTrack, BridgeArcs, PersonAvatar,
  AvatarStack, raw `MuiButton` export; AppShell/AuthShell/StatTile/Brand restyled.
- Student dashboard rebuilt on real data (passport, this week's XP, Jo route,
  next steps, mentor session) + `student/tests/StudentDashboard.test.tsx`.
- Marketing: new hero (example passport, faces), light nav, product intro on
  canvas, faces on persona cards and mentors tile, muted-text contrast fixes.
- Home page rebuilt (f7d7013) after the founder pointed at allthingswtf.com: dark grainy gate, the crew (faces + Jo mascot), big questions, four colour pillar cards, "Sign your passport" signature pad, draggable proof wall (labelled examples), sourced numbers; Unbounded for marketing headlines only.
- Backend: `GET /api/jo/roadmaps/` and `/api/jo/roadmaps/latest/` + tests.
- Sign-in portals (ADR-026): `/login` chooser, `/login/{student,mentor,recruiter}`, unlisted `/admin/login` with the TOTP step; API `portal` param with 403 `wrong_portal`; super admins admin-portal only; social login no longer signs in admins or links unverified emails. Tests: `accounts/tests/test_portals.py`, `auth/tests/portals.test.tsx`.
- Deploy fix: GHCR image names lowercased (owner `JerilJoy1310`).
- Local backend venv must be **Python 3.12** (3.13 breaks litellm's `re.T`).

**Notes:** Design canvas "Bridgelyn — design directions" holds options A–E and
the palette sheet. To try another palette, change values in `tokens.ts` and
`tailwind.config.js` only. Favicon is still the old one — needs a decision.
PR: https://github.com/JerilJoy1310/BridgeLyn-V2.0/compare/main...design/proof

---

## Session 37 — Production on AWS (one-command server), deploy fixes

**Trigger:** Deploy job kept failing with "missing server host"; user weighed
Vercel / GCP / AWS and chose AWS ("do it").

**Found:** `bridgelyn.in` now uses Cloudflare nameservers and
`api.bridgelyn.in` has no DNS record; the GCP VM was never wired for
auto-deploy (images built on the VM). The deploy job failed only because the
`VM_*` secrets don't exist.

**Built / Decided / Fixed:**
- ADR-027: production on one EC2 `t3a.large` in Mumbai. `infra/aws/` Terraform
  (VPC, Elastic IP, firewall, IAM role with Session Manager + S3, private media
  + backup buckets, DLM daily snapshots, recover/reboot alarms, budget alert,
  S3 state) + `user_data.sh.tftpl` first boot + `bootstrap.sh` (CloudShell one
  command: installs Terraform, creates the deploy key, plans, asks, applies,
  prints DNS records and GitHub secrets). Guide: `docs/DEPLOYMENT-AWS.md`.
- `scripts/gen-env-prod.sh`: `.env.prod` from the template with generated
  secrets (realtime JWT secret = Django key), S3 media via IAM role when
  `MEDIA_BUCKET` is set, console e-mail; never overwrites.
- `deploy.yml`: deploy job skips with a warning when `VM_HOST` is unset; GHCR
  login only when `GHCR_PAT` is set. `frontend/vercel.json` kept for an optional
  Vercel preview of the SPA.
- Compose default registry → `ghcr.io/jeriljoy1310/bridgelyn` (manual
  `up -d` on the server no longer pulls the old owner's images).
- Checked: shellcheck clean, HCL parses, references and template variables
  cross-checked, env generator tested (14 assertions). Terraform itself was not
  run here; `bootstrap.sh` runs `terraform plan` before anything is created.

**Notes:** Order to go live: merge to `main` → CloudShell command → Cloudflare
A records (DNS only) → secrets `VM_HOST`/`VM_USER=deploy`/`VM_SSH_KEY`/
`GHCR_PAT` → Actions → Deploy. Then retire the GCP VM.

**Follow-up (same session):** The user's new AWS account uses the *new AWS
experience* (projects): AWS locks it to Sydney (`ap-southeast-2`) for India
and its Free plan only runs small instance types. `bootstrap.sh` now detects a
denied Region and falls back to the console's Region (budget scales: $60
Mumbai / $100 elsewhere), accepts `BRIDGELYN_INSTANCE_TYPE`, and the subnet
uses the Region's first available zone. Agent Toolkit for AWS can't be set up
from the cloud workspace (no route to AWS endpoints); it isn't needed for the
deploy.

**Server created (Free plan, credits only):** Sydney, `m7i-flex.large`,
Elastic IP `32.236.121.33`, instance `i-0ff5b2fdcbdac7379`; budget e-mail to
the founder's Gmail; budget counts usage before credits (PR #5).

**Private preview:** `SITE_PASSWORD` GitHub secret → deploy writes
`caddy/site-lock.caddy` (basic auth, user `bridgelyn`, plus noindex) imported
by the Caddyfile through a glob (no file = public); caddy now mounts the whole
`caddy/` directory and is reloaded after each deploy.

**Live (same session):** The Cloudflare login had no `bridgelyn.in` zone; the
domain is registered at Hostinger, so its nameservers went back to Hostinger
(`ns1`/`ns2.dns-parking.com`) with A records `@`, `www`, `api` → the Elastic IP
(old e-mail sending records removed by the founder). Secrets set (`VM_HOST`,
`VM_USER`, `VM_SSH_KEY`, `SITE_PASSWORD`); Actions → Deploy green with the SSH
step run. Checked: `api.bridgelyn.in/readyz` → database, cache and event bus
ok; `bridgelyn.in` answers with the password prompt. PR #7 (a `SITE_DOMAIN`
variable for running on another domain) closed as not needed. Docs updated to
the live setup (ROADMAP, ENVIRONMENT, DEPLOYMENT-AWS, ADR-027 "As built").

**Public + social sign-in (same session):** The founder asked to remove the
password (delete `SITE_PASSWORD`, redeploy) and why Google sign-in didn't work:
no client ID existed anywhere, so the SPA showed a developer hint and the API
would have refused the token. Now `socialConfig.ts` (auth) holds the client
IDs; an unconfigured provider renders its hint only in development and nothing
in production, and the login / student sign-up pages drop the social block and
its divider when no button would show (`socialSignIn.test.tsx`). `deploy.yml`
writes `GOOGLE_OAUTH_CLIENT_ID` / `LINKEDIN_CLIENT_ID` (repo variables) and
`LINKEDIN_CLIENT_SECRET` (secret) into `.env.prod` on each deploy, only when
set. Google Cloud steps: DEPLOYMENT-AWS → *Turn on Google sign-in*.

**Privacy + Terms pages (same session):** Google keeps an External app in
Testing until Branding has a home page and a privacy policy link, and the site
had neither page. Added `/privacy` and `/terms` (marketing module,
`LegalLayout` + `PrivacyPage` / `TermsPage`, lazy routes in the shell) and
linked both from the footer, which is on the home page as Google expects. The
privacy policy is written from what the code actually stores and sends (no
résumé files kept, AWS Sydney hosting, AI/e-mail/video/error-monitoring
providers, Google user data and Limited Use, DPDP Act rights, 18+); contact
`hello@bridgelyn.in`. Both are drafts for the founder to review, not legal
advice. Test: `marketing/tests/legal.test.tsx`.

**Next:** Google client ID (founder, in Google Cloud) → repo variable → deploy;
upgrade the AWS account to the Paid plan before the credits run out (about a
month); real keys for e-mail, AI and Daily.co; first admin account; CSP
enforcement; delete the old GCP VM.

## Session 38 — Site-wide design: light home, people on every page, home road map

**Commits:** 92b6ab8 … d96a045 on branch `design/site-wide` (ADR-028)

**Trigger:** Founder, with screenshots of the Evergreen sign-in and dashboard
pages: "I need this kind of design for my entire website", the light home
"like my screenshot", "with background lines", and line-drawn caricature people
inside the student, mentor, recruiter and admin pages ("don't just put blank
backgrounds"). Then: a cartoon road map on the home page so students get the
whole journey "in one nutshell".

**Built / Decided / Fixed:**
- Home: the light passport home is back (Hero, TalentParadoxDark,
  PillarsBento, IndustryShift, ImpactNumbers, PersonaCards); the dark grainy
  gate from f7d7013 and the Unbounded font are gone. New `StudentRoad`
  section (`#how-it-works`, right after the hero): six numbered stops on a
  winding road (Jo plans the route, strengths, proof, verified, mentor, hired)
  with XP coins, faces, stamps, a start sign and a finish flag; a vertical road
  on phones.
- Logo: through-arch bridge mark and lockups (design artifact "Bridgelyn
  logo"). The favicon swap waits for the founder's go-ahead.
- maya-kit: `HeroPanel` (+ `HeroMark`), `SectionCard`, `PeopleScene`,
  `InitialTile`, `EmptyState` art `faces` / `jo`, `firstName()`, MUI Button
  variants `proof` and `onDark`; AppShell backdrop (dot grid fading down,
  bridge arcs, section eyebrow). On phones a hero's people become a compact row.
- Every app page redesigned on that anatomy: student (Jo, ATS, mentors,
  showcase, applications, jobs, verification, assessments, feed, events,
  initiatives, community, leaderboard, newsroom, notifications, support),
  mentor (home, schedule with a week strip, application pending), recruiter
  (home with live roles and verified talent, hiring pipeline with an AI fit
  meter, talent search with goals), admin (home with live queues,
  verification, support with Waiting / Resolved).
- Behaviour: mentors can decline a request (cancel transition); "See goals" in
  talent search records one profile view; recruiter roles show before the form
  on phones; greetings skip titles ("Dr. Asha Rao" is greeted as Asha).
- Tests: `maya-kit/tests/page-kit.test.tsx`, MentorSessionsPage,
  RecruiterDashboard, TalentSearchPage, AdminSupportPage, the home road map.
  92 frontend tests pass; lint, types and build clean; no page scrolls
  sideways at 320 px.

**Notes:** Visual QA ran on a local build with `seed_demo` plus a throwaway
QA seed in the local dev database (not committed). The repo has no Prettier
config: don't run Prettier over files (it reflows them to 80 columns).

## Session 39 — Home page: lines and cartoon people in every section

**Trigger:** After PR #11 went live, the founder pointed at https://bridgelyn.in:
the home page background still had "no cartooning, no lines".

**Built / Decided / Fixed:**
- `marketing/sections/Backdrop.tsx`: dot grid that fades out, big bridge arcs
  in a corner (plus a smaller echo), gold sparks (not on phones). Behind every
  home section and the footer (`isolate` on the section, backdrop at `-z-10`).
- `HeroBridge`: a cartoon through-arch bridge under the hero with line-drawn
  students crossing from a CAMPUS sign to a CAREER flag, picking up Verified,
  +50 XP, Endorsed and Hired stamps; crops to the middle on phones.
- Talent paradox: each number drawn as ten students with its share ringed.
  Impact goals: a drifting crowd of line-drawn students.
- maya-kit `SvgAvatar`: the same faces drawn inside an SVG so they scale with
  an illustration.
- Fixed a live phone bug: the hero grid grew to the passport's width and cut
  the headline and buttons at 320 px (`grid-cols-1` lets the track shrink).
- Deep sections use `bg-bridgedeep` instead of a hard-coded hex.

## Session 40 — Favicon

**Trigger:** "create a favicon symbol of bridgelyn", "bridgelyn should be on
favicon". The tab still showed Vite's default lightning icon.

**Built:** `frontend/public/favicon.svg`, `favicon.ico` (16/32/48) and
`apple-touch-icon.png` (180, full-bleed for iOS): a white "B" in Inter 800
(the wordmark's font) with the gold bridge deck through its waist, on the deep
Evergreen tile. Linked from `index.html` with `?v=2` so browsers drop the
cached Vite icon. The full name stays readable in the tab title beside it; a
whole word can't be read at 16 px.

**Fixed (same session):** the founder couldn't see the new icon after the
deploy: `index.html` went out with no `Cache-Control`, so browsers kept the old
page for a while on their own guess. `frontend/nginx.conf` now sends
`Cache-Control: no-cache` for the SPA shell and the unhashed files (a cheap 304
when unchanged); hashed `/assets/` keep the one-year immutable cache.

## Session 41 — Demo logins for the live site

**Trigger:** "give 3 demo logins user name and passwords" (and why the deploy
log shows "Server not configured — skip backend ***": that guard step only runs
when the server secrets are missing, so it is skipped on every healthy deploy;
GitHub masks "deploy" because it is the value of the `VM_USER` secret).

**Built:** `seed_demo` takes `DEMO_PASSWORD` (required and checked by the
password rules outside DEBUG, never printed) and `--accounts-only` (no sample
jobs or event). New manual workflow `.github/workflows/demo-accounts.yml` runs
it on the server over SSH. Tests: `mentorship/tests/test_seed_demo.py`.
Docs: DEPLOYMENT-AWS → optional demo logins.

**Notes:** The demo mentor is verified and bookable, so real students can see
"Dr. Asha Rao" in Find a mentor; the demo student shows in talent search.

## Session 42 — Home: the big questions (the hook)

**Trigger:** the founder pointed out that the hook from the earlier dark home
was missing: "Big questions". Design elsewhere unchanged.

**Built:** `marketing/sections/BigQuestions.tsx`, right after the hero: the three
questions ("Why does a degree still speak louder than what you've built?",
"Why do only 17% actually get hired?", "What if your proof did the talking?")
as cartoon speech bubbles from line-drawn students, answered by the Bridgelyn
"B": "What's your proof? Let's build it." with a sign-up button and the 17%
sources. Home page test covers it.

---

## Session 43 — Learn, Research, 12 languages, careers and mentor reviews

**Trigger:** the founder shared a feature video and AhamX's launch: add what
Bridgelyn is missing (open-source learning content, research, personalised
learning, upskilling, many languages) without changing the design; then more
courses from basic to advanced, dashboards for students and mentors, mentor
courses and tasks, and per course: job titles, skills, salary trend, free labs
and a cartoon.

**Built:** ADR-029 and ADR-030.
- Learn: 14 paths, 42 modules, 126 lessons, 378 check questions and 42 projects
  (Backend, Frontend, Data, AI/ML, Cloud & DevOps, Research, Career readiness,
  Git & GitHub, Python, DSA, System design, Generative AI, Cybersecurity, and
  Mentoring for mentors), spaced review, readiness with evidence, Ask Jo,
  on-demand lesson translation.
- Careers panel (roles, skills, India salary bands with sources, checked
  December 2026), free labs and a cartoon on every path card and page.
- Mentor project reviews (`/mentor/reviews`, nav for mentors and admins),
  Learning card on the student dashboard, Project reviews card on the mentor
  dashboard.
- Research page; 12 languages across the app and the home page.

**Notes:** translations are machine-made — have native speakers review them.
Re-check salary bands every quarter (`apps/learning/content/careers.py`).
Lesson translation and grounded answers need an AI key.

---

## How to add a new session entry

At the end of every working session, append:

```
## Session NN — short title

**Commit:** <hash> <subject>

**Trigger:** What the user asked for.

**Built / Decided / Fixed:** Bullet list.

**Notes:** Anything the next session should know.
```

Keep it terse — one screen per session if possible. Link to commits and
ADRs rather than re-explaining.

## Session 44 — Ten tech courses, practice lab, certificates

- 10 new paths (Java, JavaScript & Node.js, SQL & databases, Cloud, Mobile,
  Testing/QA, UI/UX, Data engineering, Linux, Embedded & IoT): 90 lessons,
  270 questions, 30 projects, with careers, India salary bands (sources,
  checked 2026-12), free labs and a cartoon each. Library: 24 paths.
- Practice lab `/learn/lab`: 7 Python + 7 SQL exercises in the browser
  (Pyodide, sql.js), instant checks, drafts, 10 XP once (ADR-031).
- Certificates on passing a path; public `/certificates/<code>` with print to
  PDF, Add to LinkedIn and copy link.
- Fixes: right answers spread across positions; whole-word role matching.
- 60 new UI strings in 11 languages.


## Session 45 — Deploy fix: health probes and ALLOWED_HOSTS

- Deploys after PR #19 failed: Docker probed core at `localhost:8000/readyz`,
  production `ALLOWED_HOSTS` holds only the public domain, so Django answered
  400 and the healthy container was marked unhealthy. The public `/readyz` was
  `ready` throughout.
- Fix: `HealthProbeMiddleware` answers `/healthz` and `/readyz` (GET/HEAD)
  before host validation; every other path is still host-checked. Tested.

## Session 46 — Video lessons on every path; skill-proof talent search

- Every path's page has free video lessons (2–3 each) from open
  courses: freeCodeCamp, Harvard CS50, Andrej Karpathy, Microsoft Research,
  Life at Google, TEDx and others. They play in place from YouTube's
  privacy-enhanced player once the learner presses play; ids checked with
  YouTube oEmbed (embedding allowed). Path cards show the count (ADR-032).
- Talent search ranks skill searches by proof: verified > mentor-approved
  project > certificate > lesson check > published project > listed. Cards
  say how each searched skill is shown, list proven skills with the project or
  course behind them, and mark proven matches. "Proven skills only" filter;
  several skills, comma-separated.
- Verified mentors get the same search at `/mentor/students` (nav entry and a
  dashboard card).
- Talent search page and mentor dashboard quick links now go through `t()`:
  58 new UI strings in 11 languages.

## Session 47 — Home: open with the problem statement

- Founder: start the home page with the big questions as a problem statement,
  keep the design, and remove the cartoon bridge "and all". Reviewed first as
  a design mockup (desktop + 360 px phone).
- `BigQuestions` now opens the page and holds its only `h1`: label "The
  problem", headline "Students have the skills. Hiring can't see them.", a line
  with the numbers (India Skills Report 2026: 70% of engineering graduates
  employable; Unstop Talent Report 2025: 83% without a job or internship
  offer) and their sources, then the three questions and "What's your proof?
  Let's build it." Both figures were checked against coverage of the reports.
- `Hero` moved second: its headline is an `h2` (same look) and it animates as
  it scrolls into view. The cartoon bridge (`HeroBridge`, deleted) and the
  scrolling facts strip under it are gone; `Marquee` stays in maya-kit.
- 4 new strings in 11 languages (machine-made: native review needed), 10
  unused keys removed. `HomePage.test.tsx` checks the new order.
