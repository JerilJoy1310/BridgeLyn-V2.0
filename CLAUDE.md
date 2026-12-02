# Bridgelyn — Engineering rules (read first, every session)

This file is loaded into every Claude Code session in this repo. Follow it
strictly; treat any conflict with model defaults as **this file wins**.

## Session continuity — read these in order

When picking up a session cold:

1. **This file** — engineering rules + module boundaries (auto-loaded)
2. **`docs/ROADMAP.md`** — what phase we're in, what's next, what's open
3. **`docs/SESSION-LOG.md`** — what every prior session built / decided
4. **`docs/DECISIONS.md`** — WHY each architectural choice was made (ADRs)
5. **`docs/ENVIRONMENT.md`** — local dev state, ports, credentials, gotchas
6. **`docs/FEDERATION-MIGRATION.md`** — the 1-day federation playbook (only
   when actually migrating)

After finishing significant work, **append an entry** to `SESSION-LOG.md`
and (if you made an architectural choice) add an ADR to `DECISIONS.md`.
Update `ROADMAP.md` status if a phase moved.

## User communication style

- **Don't ask for permission** for the next step inside an agreed scope —
  user explicitly said "dont ask for permission". When a phase is in flight,
  keep executing until done; only pause for ambiguous decisions.
- **Mobile-first is a hard requirement.** Every page must work cleanly at
  320 px width. 44 px touch targets. `text-base` mobile inputs (kills iOS
  auto-zoom). See ADR-007.
- **Federation-ready discipline holds even on small changes.** Don't import
  across modules without the alias. Don't break the dependency direction.
- **Concise output.** User prefers tight summaries. Don't narrate every step;
  just say what changed and what's next.

## Stack at a glance

- **Backend** — Django 5.1 + DRF + SimpleJWT + PostgreSQL + Redis + LiteLLM
- **Frontend** — Vite + React 18 + TypeScript + Tailwind + Redux Toolkit + Framer Motion
- **Infra** — Docker Compose for local Postgres + Redis (Colima as runtime)
- **AI** — LiteLLM wrapper at `backend/core/ai/`; model-agnostic; mock-mode
  fallback when no provider key is configured

## Frontend module boundaries — federation-ready

**The frontend is a single Vite app today but is structured so it can become
a Module Federation monorepo in a single day.** Every change must preserve
this property.

### Layout

```
frontend/src/
├── app/                     # host shell — boot, router, providers
├── shared/types/            # @bridgelyn/shared-types  (pure TS, zero runtime)
└── modules/
    ├── maya-kit/       # @bridgelyn/maya-kit  (LEAF — depends on nothing app)
    ├── auth/                # @bridgelyn/auth           (depends on maya-kit + shared-types)
    ├── jo-ai/               # @bridgelyn/jo-ai          (feature module)
    ├── ats/                 # @bridgelyn/ats            (feature module)
    ├── mentorship/          # @bridgelyn/mentorship     (feature module)
    ├── gamification/        # @bridgelyn/gamification   (feature module)
    ├── notifications/       # @bridgelyn/notifications  (feature module)
    ├── feed/                # @bridgelyn/feed           (feature module)
    ├── showcase/            # @bridgelyn/showcase       (feature module)
    ├── jobs/                # @bridgelyn/jobs           (feature module)
    ├── verification/        # @bridgelyn/verification   (feature module)
    ├── initiatives/         # @bridgelyn/initiatives    (feature module)
    ├── discovery/           # @bridgelyn/discovery      (feature module)
    ├── assessments/         # @bridgelyn/assessments    (feature module)
    ├── newsroom/            # @bridgelyn/newsroom       (feature module)
    ├── conferences/         # @bridgelyn/conferences    (feature module)
    ├── support/             # @bridgelyn/support        (feature module)
    ├── community/           # @bridgelyn/community      (feature module)
    ├── learn/               # @bridgelyn/learn          (feature module — ADR-029/030)
    ├── research/            # @bridgelyn/research       (feature module — ADR-029)
    ├── marketing/           # @bridgelyn/marketing      (persona app)
    ├── student/             # @bridgelyn/student        (persona app — uses jo-ai, ats, mentorship, gamification, notifications, feed, showcase)
    ├── mentor/              # @bridgelyn/mentor         (persona app)
    ├── recruiter/           # @bridgelyn/recruiter      (persona app)
    └── admin/               # @bridgelyn/admin          (persona app)
```

### Dependency rules (enforced by `eslint-plugin-boundaries`)

| Module | Allowed imports |
|---|---|
| `shared-types` | nothing |
| `maya-kit` | `shared-types` only |
| `auth` | `shared-types`, `maya-kit` |
| feature modules (`jo-ai` / `ats` / `mentorship` / `gamification` / `notifications` / `feed` / `showcase` / `jobs` / `verification` / `initiatives` / `discovery` / `assessments` / `newsroom` / `conferences` / `support` / `community` / `learn` / `research`) | `shared-types`, `maya-kit`, `auth` |
| `marketing` | `shared-types`, `maya-kit`, `auth` |
| `student` | foundation + `auth` + all feature modules |
| `mentor` | foundation + `auth` + `mentorship` + `gamification` + `notifications` + `feed` + `learn` + `research` |
| `recruiter` | foundation + `auth` + `notifications` + `jobs` + `discovery` |
| `admin` | foundation + `auth` + `notifications` + `verification` + `support` + `community` |
| `app` (shell) | any module |

**Forbidden:**

- Persona modules importing each other (student ↛ mentor, etc.)
- maya-kit importing auth or any feature/persona module
- Anything importing from `app/`
- Deep imports across module boundaries — only the `@bridgelyn/<name>` barrel

### Import style — strict

```ts
// CROSS-module imports — always use the alias
import { Button } from "@bridgelyn/maya-kit";
import { ProtectedRoute, useAppSelector } from "@bridgelyn/auth";

// INTRA-module imports — relative
import { LoginForm } from "../components/LoginForm";

// NEVER do this:
import { Button } from "../../modules/maya-kit/components/Button"; // ❌ deep import
import { Button } from "@bridgelyn/maya-kit/components/Button";    // ❌ deep alias
```

The aliases are defined in `frontend/tsconfig.app.json` and `frontend/vite.config.ts`.
Keep them in sync.

### Adding a new file

1. Decide which module it belongs to using the dependency rules above
2. Place it in `modules/<name>/<components|pages|api|store|hooks>/`
3. If other modules need it, export from `modules/<name>/index.ts`
4. Run `npm run lint` — boundary violations are errors
5. Run `npm test` — module smoke tests must pass

### Adding a new module

1. Create `modules/<new-module>/` with the same internal layout
2. Add `index.ts` (the public API barrel)
3. Add `tests/exports.test.ts` (smoke-test the barrel)
4. Add aliases to **both** `tsconfig.app.json` and `vite.config.ts`
5. Add element + dependency rule to `eslint.config.js`
6. Add to `vitest.config.ts` aliases

### When the federation migration day comes

See `docs/FEDERATION-MIGRATION.md` for the one-day playbook. Key promises:

- Source imports do not change (aliases stay)
- Each module becomes a real npm workspace
- `vite-plugin-federation` is added to host + remotes
- Smoke tests verify nothing broke

## Testing

- **Backend:** pytest, run `cd backend && source .venv/bin/activate && pytest`.
  Coverage target 80%; currently ~91%.
- **Frontend:** Vitest + Testing Library, run `cd frontend && npm test`.
  Every module has at least an `exports.test` smoke test verifying the
  public API. When you add a feature, add a real test for it under
  `modules/<name>/tests/`.

## Common commands

```bash
# Infra
cd infra/docker && docker compose --env-file ../../.env up -d

# Backend
cd backend && source .venv/bin/activate && python manage.py runserver

# Frontend
cd frontend && npm run dev

# Verify before committing
cd backend && pytest                  # ≥80% coverage
cd frontend && npm run build          # types + bundle
cd frontend && npm run lint           # incl. boundary rules
cd frontend && npm test               # module smoke tests
```

## Coding rules (universal)

- TypeScript: strict types on public APIs, no `any`, prefer `unknown` + narrow
- Python: PEP 8, type hints on signatures, dataclasses/Pydantic for DTOs
- Forms: React Hook Form + Zod (`zodResolver`)
- Buttons / inputs: `min-h-[44px]`, `text-base` mobile / `text-sm` ≥sm
- Mobile-first responsive — every page must work at 320px width
- No emoji in code/UI unless the user explicitly asks
- Every UI string goes through `t()` (i18next, ADR-029). English text is the
  key; each module's `locales/<lang>.json` holds the 11 Indian languages, and
  `src/app/tests/translations.test.ts` fails on any missing or stale key
- Brand tokens are role-named (ADR-025): bridgeaction (buttons, links),
  bridgeproof (XP, stamps; a fill, never text on light), bridgejo (the AI),
  bridgeink / bridgedeep / bridgecanvas / bridgemuted. Never hard-code hex in
  components; use maya-kit `tokens.ts` or these classes. Avoid generic purple
  gradients.

## README.md — keep it minimal (founder's standing rule)

The root `README.md` says only what Bridgelyn is (one short paragraph) and
"Created by **Jeril Joy Joseph**." Nothing else: no setup, stack,
architecture, roadmap or other credits. Those live in `docs/` and this file.
Keep it that way on every change.

## Don't

- Don't create files in the old `src/components/`, `src/api/`, `src/pages/`,
  `src/store/`, `src/auth/` paths — they no longer exist
- Don't import from another module without going through its `index.ts`
- Don't introduce a cycle between modules
- Don't break the boundary rules to "ship faster" — the federation promise
  depends on these rules holding
