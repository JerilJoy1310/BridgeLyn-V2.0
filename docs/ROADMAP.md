# Bridgelyn — Roadmap

> Living doc. Update at the end of every working session.

## Deployment status — live on AWS (ADR-027)

**Live since 2026-11-30.** One EC2 server in **Sydney** (`ap-southeast-2`,
`m7i-flex.large`, AWS Free-plan credits) created by `infra/aws/` (one CloudShell
command: `infra/aws/bootstrap.sh`), running `infra/docker/docker-compose.prod.yml`
behind Caddy for **https://bridgelyn.in** + **https://api.bridgelyn.in**. DNS at
Hostinger (A records `@`, `www`, `api` → the Elastic IP). Public since the same
day: the private-preview lock (`SITE_PASSWORD` secret) was removed; setting the
secret again re-locks the site on the next deploy. `deploy.yml` (test-gated)
deploys on every push to `main`. Uploads on S3 (IAM
role), nightly DB dumps to S3, daily snapshots, auto-recovery, billing alert.
Steps and operations: `docs/DEPLOYMENT-AWS.md`.

**Before the credits run out (about a month at ~US$96/month):** upgrade the AWS
account to the Paid plan (unused credits carry over). Otherwise AWS closes the
account and the site goes offline (90 days to upgrade and recover). The budget
e-mail at US$80 of usage is the cue.

**Pending:** Google sign-in needs its client ID in the repo variable
`VITE_GOOGLE_OAUTH_CLIENT_ID` (steps in `docs/DEPLOYMENT-AWS.md`; until then the
button is hidden in production), and the app published in Google Auth Platform
once Branding links `/privacy` and `/terms`. Have the Privacy Policy and Terms
(drafted from the code) reviewed, and make sure `hello@bridgelyn.in` receives
mail. Real keys for SMTP, AI and Daily.co in
`.env.prod`, the first admin account, CSP enforcement (django-csp). Delete the
old GCP VM (ADR-023) if it still runs.

## Learn, Research & languages — ✅ built (ADR-029, ADR-030, ADR-031, ADR-032)

- ✅ 24 paths incl. Java, JavaScript/Node, SQL, Cloud, Mobile, QA, UI/UX, data
  engineering, Linux, Embedded/IoT; in-browser Python/SQL lab; certificates
- ✅ Free video lessons on every path (open lectures, played in place)
- ✅ Talent search ranked by skill proof, for recruiters and verified mentors
- Next: BBA/MBA, fintech, banking, accounting/GST, B.Tech branch, non-tech and
  aptitude courses


14 learning paths (126 lessons, 42 projects) on open-licence sources, each with
a careers panel (roles, skills, India salary bands with sources), free labs and
a cartoon; mentor-only courses and mentor project reviews; a Research page; the
app in English and 11 Indian languages.

**Still missing compared with AhamX (next phase):** a creator studio for
mentors and colleges to author paths (and AI-made video lessons); organisation,
programme and batch admin for colleges; "people to connect with" suggestions; a
weekly AI progress summary; sharing achievements to LinkedIn; importing a
résumé or LinkedIn profile; India-hosted enterprise plans; sign-in with mobile
number. **Upkeep:** native-speaker review of translations; re-check salary
bands every quarter.

## Target & architecture (read before planning new work)

**Scale target:** ~10,000 students, high daily-active usage (~100–200 req/s
peak). Resilience goal stated by the user: *"one app should not bring down the
whole website."*

**Architecture decision (ADR-014): core monolith + 4 satellites.** Not full
microservices (overkill at this scale), not a single monolith. The core
Django API holds identity + personas + most domains and runs multi-instance;
four components with genuinely different scaling/failure profiles are extracted
as independent **FastAPI** (Python-everywhere) services so a failure in one
cannot take down the rest:

1. **AI service** — Jo, ATS, recruiter screening, media, news (LLM latency/cost)
2. **Feed/Social service** — posts/likes/reposts/showcase (read-heavy)
3. **Notifications service** — in-app + email + push (async, must not block)
4. **Realtime gateway** — websockets: live banner, chat, presence (ASGI)

Services communicate over an **event bus (Redis Streams)** + REST, with the
**outbox pattern**, circuit breakers, timeouts/retries, and graceful
degradation. Frontend stays federation-ready (already done). Extract more
services later only when load proves the need. Full rationale, diagram, and
resilience patterns: **ADR-014** in `docs/DECISIONS.md`.

**Feature scope** now targets parity with the reference build
(`JerilJoy1310/BridgeLyn`): community feed, jobs board, gamification, student
showcase, notifications, events, assessments, talent discovery, etc. — folded
into the phases below.

## Status snapshot

| Phase | Title | Status | Headline outcome |
|---|---|---|---|
| 1 | Auth + 4 persona scaffolds | ✅ done | Register/login flows for Student/Mentor/Recruiter/SuperAdmin |
| 2 | Jo AI + ATS résumé intelligence | ✅ done | Career roadmap, skill gap, ATS scoring — with mock-mode fallback |
| 2.5 | Google + LinkedIn OAuth | ✅ done | Social sign-in for all 3 user personas |
| — | Mobile-first responsive pass | ✅ done | 44px touch targets, hamburger nav, iOS auto-zoom guard |
| — | Marketing homepage rebuild (Revolut-inspired) | ✅ done | Dark hero with cursor glow, bento, sticky Jo story, persona cards |
| — | Federation-ready frontend layout | ✅ done | `modules/<name>/` + ESLint boundaries + smoke tests |
| 2.7 | Auth hardening (bundled) | ✅ done | HttpOnly cookies + CSRF + rate limit + 2FA (Super Admin) + sec headers + audit + django-axes lockout |
| **2.9** | **Scale foundation** | ⏳ wrapping up | ✅ AI satellite, ✅ CI/CD, ✅ event bus, ✅ observability (health/logs/Sentry/**Prometheus**), ✅ S3/R2 storage, ✅ API gateway (Nginx), ✅ multi-instance core. Remaining: Postgres read replica |
| 3 | Mentorship sessions | ✅ done | models + tz-aware booking + lifecycle API + Daily.co rooms (mock fallback) + full booking UI + demo seed + reviews/endorsements (recompute rating) + Celery 24h/1h reminders + no-show automation |
| 3.5 | Engagement layer | ✅ done | gamification (XP/levels/leaderboard) + notifications (bus consumer + bell) + community feed (posts/likes/reposts, cursor) + student showcase + realtime gateway (ASGI ws satellite). All event-driven via the bus (ADR-021) |
| 4 | Opportunities & Verification | ✅ done | jobs board (post/apply/pipeline) + recruiter AI screening + verification (request → admin decision → badges) + Projects/Initiatives Hub. All event-driven (notifications fan-out) |
| 5 | Discovery & Intelligence | ✅ done | talent search (Postgres FTS) + profile-view analytics + Assessment Center (Big Five) + Newsroom (AI seam). Media intelligence deferred to its own AI-satellite effort |
| 5 | Discovery & Intelligence | pending | Talent search, profile-view analytics, Assessment Center (OCEAN), newsroom, media intelligence |
| 6 | Community & Support | ✅ done | events/conferences (host/register) + support & escalation (query portal, staff queue, well-being) + community links directory. Event-driven notifications |
| 7 | Payments | ⛔ dropped for v1 | B2B product — pricing/contracts handled outside the product for v1 (ADR-022). Revisit only if self-serve billing is needed |
| 7 | Payments | pending (deferred — last) | Razorpay/Stripe for student premium, mentor payouts, recruiter B2B |

## Next pickup point

**Phases 1 → 5 are ✅ complete.** Auth + 4 personas, Jo AI + ATS, OAuth, auth
hardening, scale foundation (AI satellite, event bus, observability, Nginx gateway,
multi-instance), mentorship, engagement layer (gamification/notifications/feed/
showcase/realtime), opportunities & verification (jobs/AI screening/verification/
initiatives), and discovery & intelligence (talent search/profile-view analytics/
assessment center/newsroom). Everything is event-driven through the Redis Streams
bus; the app is full-MUI behind `@bridgelyn/maya-kit` with 13 frontend feature
modules + 1 ASGI satellite.

**Phase 6 — Community & Support is ✅ complete:** events/conferences (host/
register), support & escalation (query portal + staff queue + confidential
well-being), community links directory.

**The full functional roadmap (Phases 1 → 6) is done.** Payments (Phase 7) is
**dropped for v1** — B2B, billing handled outside the product (ADR-022). What
remains is hardening/launch-readiness, not new feature phases:
- Deferred infra: feed/notifications → FastAPI satellites (when load justifies),
  maya-kit full Tailwind removal (marketing → SSR), Postgres read replica,
  media intelligence (AI satellite).
- Pre-launch: CSP enforcement (django-csp), top-level React ErrorBoundary, SMTP
  email backend, dashboard IA grouping, broader E2E coverage. See "Open items".

**Deferred (not blocking):** media intelligence (AI satellite, Phase 5 tail);
feed/notifications physical extraction to FastAPI satellites (until load justifies —
ADR-021); maya-kit full Tailwind removal (waits on marketing → SSR); Phase 2.9
Postgres read replica + hot-read cache.

### Running the gatewayed stack (ADR-019)

```bash
cd infra/docker
docker compose --env-file ../../.env --profile gateway up -d --build
# API + 2 core replicas behind Nginx at http://localhost:8080
# /healthz, /readyz, /metrics (internal only) all proxied through the gateway
```

The default dev inner-loop is unchanged: `manage.py runserver` on the host.

## Design language (ADR-025, ADR-028)

- ✅ Role-named tokens + Evergreen palette, Plus Jakarta Sans, self-hosted fonts
- ✅ Talent Passport components + illustrated faces; student dashboard on real data
- ✅ One page anatomy on every student, mentor, recruiter and admin page: arc-lined
  backdrop, deep hero with line-drawn people, section cards, illustrated empty
  states (ADR-028, Session 38)
- ✅ Home: light passport hero + cartoon road map of the student journey
- ✅ Home backgrounds: bridge arcs + dot grid behind every section, cartoon bridge
  of students under the hero, face tallies and a student crowd (Session 39)
- ✅ Logo: through-arch bridge mark and lockups
- ✅ Favicon: a white "B" with the gold bridge deck on the deep tile (Session 40)
- ✅ Home opens with the problem statement (the big questions); the passport hero
  follows as the answer, without the cartoon bridge or the facts strip (Session 47)
- ⏳ Design-system artifact sync

## Open items / tech debt

### Should clean up before user-visible launch
- **CSP enforcement** — baseline documented in `settings/prod.py` but not yet
  enforced; wire `django-csp` (Phase 2.7 follow-up, ADR-013)
- **GitHub Actions CI** — no automated test runs on PR yet
- **Error boundary** — no top-level `<ErrorBoundary>` in React; a render
  crash blacks out the whole tree
- **Frontend code splitting** — single 607 KB bundle; lazy-loading persona
  apps would cut homepage TTI ~30%
- **Email backend** — currently console-only (dev). Wire SMTP before prod.
- **Type stubs** — `boundaries-v6` migration in `eslint.config.js`
  (works fine on v5 syntax, just warns)
- **Boundary deprecation warnings** — migrate `boundaries/element-types` →
  `boundaries/dependencies` and drop deprecated `boundaries/no-private`

### Folded into Phase 2.9 (no longer loose tech debt)
- Sentry / observability, CI/CD, S3/R2 storage, read replica, multi-instance
  core, API gateway, event bus — all now scoped as Phase 2.9 deliverables

### Could defer
- LinkedIn OAuth credentials not yet configured (Google is configured)
- Database backups (PITR) — wire with the read replica in 2.9 or just after
- Storybook for design system
- E2E tests with Playwright (start the harness in 2.9 CI, grow per phase)

### Won't do for MVP
- Mobile native apps (Web only)
- Multi-tenancy / institutional SSO (mentioned in PRD as Phase 5+ future)
- Full microservices (one service per domain) — see ADR-014 for why
  core-monolith-plus-satellites is the right fit at 10k users

## Phase details

> Feature IDs below combine the original PRD (`F-*`) with parity targets from
> the reference build (`JerilJoy1310/BridgeLyn`). Each phase names the
> owning service: **core** (Django monolith) unless a satellite is called out.

### Phase 2.9 — Scale foundation (next)
- **AI service (satellite, FastAPI):** extract Jo + ATS; core calls it via REST
  + circuit breaker; mock fallback on failure. New `services/ai/`.
- ~~**Event bus:** Redis Streams + outbox table; publisher helper + consumer
  scaffold the satellites subscribe to.~~ ✅ done — `apps/events/` (ADR-015):
  transactional outbox, Celery relay (on-commit nudge + beat), Redis Streams
  transport, consumer-group scaffold + `run_event_consumer` command.
- ~~**API gateway / BFF:** single ingress (auth, routing, per-route rate limit).~~
  ✅ done — Nginx ingress + LB (ADR-019): `infra/docker/nginx/`, `gateway`
  compose profile, routes core/AI, rate-limit zones, `/metrics` internal-only.
- ~~**Observability:** Sentry, JSON logging, `/healthz` + `/readyz`, Prometheus.~~
  ✅ done — `core/observability/` (ADR-016, ADR-018): `/healthz`+`/readyz` (DB +
  cache + event-bus checks), JSON logging builder, Sentry (prod, DSN-gated),
  Prometheus `/metrics` (axes-ordering concern resolved).
- ~~**CI/CD:** GitHub Actions — pytest+coverage gate, frontend lint/test/build.~~ ✅ done.
- ~~**Storage:** S3 / Cloudflare R2 for resumes/portfolios/media.~~ ✅ done
  (ADR-017) — `django-storages`, `USE_S3`-gated, FS fallback in dev.
- **Data scaling:** ~~≥2 core API instances behind the gateway~~ ✅ done
  (ADR-019, gunicorn + 2 replicas + Nginx LB). **Postgres read replica + Redis
  hot-read cache — still pending** (defer until Feed load justifies it).
- **Tests:** service-contract tests for the AI boundary, gateway routing,
  outbox publish/consume, health probes.

### Phase 3 — Mentorship sessions (core) — ⏳ in progress
- **Features:** F-MNT-01 (virtual), F-MNT-02 (phone), F-MNT-03 (in-person),
  F-MNT-05 (scheduling), F-MNT-06 (endorsements), F-MNT-07 (reviews); ref:
  MentorMatching, MentorDirectory, MentorScheduleManager, MentorCarousel.
- **Backend:**
  - ✅ `apps/mentorship/` — `MentorAvailability` + `MentorSession` models,
    timezone-aware booking with conflict detection (`booking.py`), status
    lifecycle (`lifecycle.py`), emits `session.booked` / `session.attended`.
  - ✅ REST API — availability CRUD, mentor browse (+domain filter), booking,
    my-sessions, status transitions; role-gated.
  - ✅ Daily.co room creation on confirm of virtual sessions (`video.py`,
    mock fallback when `DAILY_API_KEY` unset — ADR-005 philosophy).
  - ✅ **Reviews + endorsements (F-MNT-06/07):** `SessionReview` (one per
    completed session, recomputes `MentorProfile.average_rating`) +
    `MentorEndorsement` (unique per mentor/endorser/skill); `reviews.py` service;
    API (`sessions/<id>/review/`, `mentors/<id>/reviews|endorse|endorsements/`);
    emits `session.reviewed` / `mentor.endorsed`. Student review UI in
    `MentorshipPage` (MUI `Rating`).
  - ✅ **Celery reminders + no-show automation:** `reminders.py` idempotent
    sweeps + `tasks.py` beat tasks (reminders every 5 min, no-show every 15 min);
    24h/1h reminders emit `notification.requested`; confirmed sessions past
    end + grace (`MENTORSHIP_NO_SHOW_GRACE_HOURS`, default 2h) auto-flag no-show.
- **Frontend:** ✅ `@bridgelyn/mentorship` feature module (typed API client) +
  student `MentorshipPage` (browse → book → my sessions, join-video link) +
  mentor `MentorSessionsPage` (availability mgmt + session queue). Routes
  `/student/mentors`, `/mentor/sessions`; dashboard tiles link in.
- **Demo:** `python manage.py seed_demo` seeds a loginable mentor (with wide
  availability) + student. Verified end-to-end over HTTP (login → browse → book
  → confirm → video room).
- **Tests:** ✅ booking conflicts + timezone math + lifecycle/perms + Daily.co +
  reviews/endorsements + reminders + no-show (52 mentorship tests, 177 backend
  total) + frontend module smoke. **Verified live over HTTP**: book → confirm →
  complete → review (rating recomputed 0→5) → duplicate review/endorse 409.

### Phase 3.5 — Engagement layer ✅ done (ADR-021)

Engagement features built **in-core** behind clean app boundaries + bus consumers;
realtime extracted as an ASGI satellite (the one genuine ASGI fit). Physical
extraction of feed/notifications to FastAPI satellites deferred until load proves
the need (ADR-014/021).

- **Gamification (core, event-driven):** ✅ `apps/gamification/` — `XPProfile` +
  `XPAward` ledger (idempotent on bus `event_id`); `service.award_xp` + level
  table; `@handler`s for `session.attended` (mentor +50 / student +30),
  `session.reviewed` (student +10), `post.created` (+15), `post.liked` (author +2).
  Leaderboard + `me` API; `@bridgelyn/gamification` (XPTile + `/leaderboard`).
- **Notifications (core, event-driven):** ✅ `apps/notifications/` — `Notification`
  (idempotent per recipient/event); `@handler(notification.requested)` fans out to
  recipients (in-app + best-effort console email), `@handler(session.reviewed)`
  notifies the mentor. API: list/unread-count/read/read-all.
  `@bridgelyn/notifications` (bell with badge + `/notifications`).
- **Community Feed (core):** ✅ `apps/feed/` — `Post` + `PostLike`, create/like/
  repost services emitting `post.*` (drives XP), **cursor pagination**,
  `liked_by_me` per page. `@bridgelyn/feed` (`/feed` composer + like/repost + load
  more).
- **Student Showcase (core):** ✅ `apps/showcase/` — `ShowcaseProject` owner CRUD +
  public published list. `@bridgelyn/showcase` (`/student/showcase`).
- **Realtime gateway (satellite, ASGI):** ✅ `services/realtime/` — FastAPI ws
  gateway; verifies the core's SimpleJWT access token, consumes the bus, pushes
  `notification.requested` to connected users. Frontend `useRealtime` hook bumps
  the bell on push (polling fallback). `realtime` compose profile (:8200).
- **Tests:** ✅ XP idempotency/levels/handlers, notification fan-out + dedupe, feed
  like-toggle + cursor pagination, showcase CRUD/permissions, realtime hub fan-out
  + ws auth. (215 backend + 7 realtime + 20 frontend.)

### Phase 4 — Opportunities & Verification (core, uses AI service)
- **Jobs board:** ✅ **done** — `apps/jobs/`: `Job` (company/recruiter, type/mode/
  skills) + `JobApplication` (one per job/applicant, status pipeline + `ai_score`
  slot). Services emit `job.posted` / `job.application_submitted` /
  `job.application_status_changed`; notifications consume them (recruiter on new
  application, applicant on status change). API: browse (skill/type filter) + post
  + apply + my-applications + applicants + status. FE `@bridgelyn/jobs`
  (JobsBoardPage, MyApplicationsPage, RecruiterJobsPage) + student & recruiter
  dashboard tiles; recruiter dashboard rebuilt with real tiles + bell. Demo seed
  adds a recruiter (`recruiter@demo.test`) + 2 jobs. 11 tests; verified live
  (browse → apply → 409 dup → recruiter pipeline → notifications fan-out).
- **Recruiter AI screening:** ✅ **done** — `apps/jobs/screening.py`: scores an
  application against the job via the model-agnostic AI seam (`core/ai`, ADR-005)
  with a skill-overlap **mock fallback** (always demoable, deterministic).
  `ScreeningPayload` (score/summary/strengths/concerns/recommendation) persisted
  to `JobApplication.ai_score`/`ai_summary`/`ai_details`. Recruiter-triggered
  `POST /jobs/applications/<id>/screen/`; "Screen with AI" button + score chip in
  `RecruiterJobsPage`. 3 tests; verified live (mock score + recommendation).
- **Verification:** ✅ **done** — `apps/verification/`: `VerificationRequest`
  (kind professional/identity/skill/project; one pending per user/kind/subject)
  → Super Admin decides (approve/reject) → approved kinds become badges. Emits
  `verification.requested`/`verification.decided`; notifications tell the
  requester. API: request/list/badges + admin queue/decide. FE
  `@bridgelyn/verification` (VerificationPage + AdminVerificationPage); admin
  dashboard rebuilt with the queue tile + bell. Document URL field ready for
  S3/R2 (ADR-017). 8 tests.
- **Projects/Initiatives Hub:** ✅ **done** — `apps/initiatives/`: `Initiative`
  (open projects/initiatives seeking collaborators) + `InitiativeInterest` (one
  per user, notifies the owner via the bus). API: browse/create/mine + express
  interest + owner sees interests. FE `@bridgelyn/initiatives` (InitiativesPage)
  + student dashboard tile. 6 tests.
- **Storage:** identity docs in S3/R2 (wired in 2.9) — `VerificationRequest.document_url`.

### Phase 5 — Discovery & Intelligence ⏳ in progress
- **Skill proof in search:** ✅ **done** (ADR-032) — skill searches rank by
  proof (verified > mentor-approved project > certificate > lesson check >
  published project > listed); `proven=1` filter; verified mentors search at
  `/mentor/students`.
- **Talent search:** ✅ **done** — `apps/discovery/`: Postgres FTS
  (`SearchVector`/`SearchQuery`/`SearchRank` over name + institution, weighted) +
  structured filters (skill, domain, verified-only). Recruiter-only API
  `GET /discovery/candidates/?q=&skill=&domain=&verified=`. FE `@bridgelyn/discovery`
  `TalentSearchPage` + recruiter "Find talent" tile. (`django.contrib.postgres`
  added.)
- **Profile-view analytics ("who viewed you"):** ✅ **done** — opening a candidate
  (`GET /discovery/candidates/<id>/`) records a `ProfileView` (deduped per
  viewer/profile/day) and emits `profile.viewed`. `GET /discovery/profile-views/`
  → total + recent viewers. FE `ProfileViewsCard` on the student dashboard.
- **Assessment Center:** ✅ **done** — `apps/assessments/`: 20-item **Mini-IPIP**
  (open-licensed Big Five) item bank; deterministic scoring (reverse-keyed items
  → 6−r, each trait normalised 0–100, no AI). `AssessmentResult` (latest = active
  profile). API: items (trait/reverse hidden), submit, me. FE `@bridgelyn/assessments`
  `AssessmentPage` (Likert questionnaire + OCEAN bars + retake) + student tile.
  8 tests; live-verified (all-neutral → all 50s).
- **Newsroom:** ✅ **done** — `apps/newsroom/`: `NewsStory` + generation via the
  `core/ai` seam (`NewsStoryPayload`, deterministic mock fallback so it's always
  populated). `generate_default_stories` (one per category) on a Celery-beat daily
  schedule + admin-triggered `POST /newsroom/generate/`. API: list (category
  filter) + detail. FE `@bridgelyn/newsroom` `NewsroomPage` (category chips,
  expandable body + key takeaways) + student tile. 5 tests.
- **Media intelligence (AI service):** multimodal image/video/audio analysis.
  _Deferred — its own focused AI-satellite effort._

### Phase 6 — Community & Support ⏳ in progress
- **Events/Conferences:** ✅ **done** — `apps/conferences/`: `Event`
  (conference/workshop/fireside/meetup, online/in-person, capacity) +
  `EventRegistration` (one per user; capacity + duplicate guarded under a row
  lock; denormalised `registration_count`). Registering notifies the host via the
  bus. API: browse upcoming (category filter) + host + register/cancel +
  my-registrations + attendees. FE `@bridgelyn/conferences` `EventsPage`
  (browse/register + host form) + student tile. Fireside chat = an event category.
  8 tests; seed adds a demo fireside event.
- **Support & escalation + well-being:** ✅ **done** — `apps/support/`:
  `SupportTicket` (category incl. confidential **well-being**; priority = the
  escalation level; status pipeline) + `TicketMessage` thread. Staff (Super Admin)
  triage queue + reply + status; staff replies/status changes notify the requester
  via the bus. API: query portal (create/list/detail/reply) + admin queue/status.
  FE `@bridgelyn/support` (`SupportPage` query portal + `AdminSupportPage` queue,
  shared `TicketThread`); student "Help & support" tile + admin "Support queue"
  tile. 8 tests.
- **Community links:** ✅ **done** — `apps/community/`: `CommunityLink` directory
  (admin-managed, category-filterable). API: public list + admin CRUD. FE
  `@bridgelyn/community` `CommunityLinksPage` + student tile + seeded links. 4 tests.
- **Evaluate:** Google Workspace integrations (Calendar/Chat/Keep/Tasks/Sheets)
  — defer or skip given Google lock-in.

### Phase 7 — Payments — ⛔ DROPPED for v1 (ADR-022)

Bridgelyn v1 is a **B2B product**; pricing, contracts, and billing are handled
**outside the product** (sales-led). No in-app payment rails are built. The
domain seams (recruiter `Company.plan` tier, etc.) remain so self-serve billing
can be added later if the model changes. Original (deferred) scope, for reference:
Razorpay/Stripe, student premium, mentor payouts, recruiter per-seat.

## Phase 2.5 + polish recap (so future sessions don't re-do)
- Google + LinkedIn OAuth — backend verifies tokens, no client-secret needed
  for Google (GIS flow). LinkedIn uses code-exchange and DOES need secret.
- All form inputs `text-base` on mobile to prevent iOS auto-zoom
- All buttons `min-h-[44px]` for touch targets
- Brand component accepts `variant="dark"|"light"` for theme-aware nav
- Nav auto-flips text/CTA colors based on scroll position
- Dark sections (Hero, JoStory, ImpactNumbers, TrustMarquee) use inline
  `backgroundColor: "#06121E"` style alongside Tailwind class as a
  belt-and-suspenders measure against Tailwind cache misses
