# Bridgelyn — Local dev environment

> Current as of Session 11. Update if anything in `~/bridgelyn-mvp/.env`
> or the install layout changes.

## Production (GCP) — LIVE

The full stack runs on a single GCE VM (ADR-023), provisioned by Terraform
(`infra/terraform/`), running `infra/docker/docker-compose.prod.yml`.

| | |
|---|---|
| Live URLs | `https://bridgelyn.in` (SPA), `https://api.bridgelyn.in` (API + `/ws`) |
| GCP project / region | `bridgelyn` / `asia-south1` (Mumbai) |
| VM | `bridgelyn` · e2-standard-2 (2 vCPU / 8 GB) · static IP **34.14.178.152** |
| DNS | Cloud DNS zone `bridgelyn.in`; registrar (Hostinger) NS delegated to Google |
| TLS | Caddy auto-issues + renews Let's Encrypt certs for all 3 hostnames |
| SSH | `ssh -i ~/.ssh/bridgelyn_deploy deploy@34.14.178.152` (key is LOCAL only, never in repo) |
| Prod env | `~/bridgelyn-mvp/infra/docker/.env.prod` on the VM only (secrets generated on the VM; never committed) |
| Mode | **verify-first**: `USE_S3=false` (local media), console email, OAuth disabled |
| Demo users | `student@` / `mentor@` / `recruiter@demo.test` · `demopass1234` |

### Operate the VM

```bash
ssh -i ~/.ssh/bridgelyn_deploy deploy@34.14.178.152
cd ~/bridgelyn-mvp/infra/docker
DC="docker compose --env-file .env.prod -f docker-compose.prod.yml"
$DC ps                 # service status
$DC logs -f core       # tail a service
$DC restart caddy      # e.g. force a cert retry
```

Images are currently built **on the VM** (tag `:local`). **Auto-CD is not yet
wired** — the VM was tar-copied (not git-cloned) and the GitHub deploy secrets
aren't set, so `deploy.yml`'s deploy job fails until: the VM is converted to a
git checkout + secrets (`VM_HOST`/`VM_USER`/`VM_SSH_KEY`/`GHCR_PAT`) + vars
(`VITE_*`) are set. `test` + `build` (push to GHCR) already pass on every push.

### Pending before real users
- Real secrets in `.env.prod`: R2 (`USE_S3=true`), SMTP, OAuth client IDs.
- CSP enforcement (`django-csp`).
- Wire auto-CD (above).
- Re-provision note: `terraform.tfstate` + `terraform.tfvars` live locally only
  (git-ignored). The deploy SSH key is `~/.ssh/bridgelyn_deploy`.

## What's running

| Service | Port | How | State |
|---|---|---|---|
| PostgreSQL 16 | 5432 | docker compose (Colima) | persistent via named volume |
| Redis 7 | 6379 | docker compose (Colima) | persistent via named volume |
| Django backend | 8000 | `manage.py runserver` (foreground or background) | venv at `backend/.venv` |
| Vite frontend | 5173 | `npm run dev` (foreground or background) | log: `/tmp/bridgelyn-frontend.log` |

## Toolchain versions

| Tool | Version |
|---|---|
| Python | 3.12.13 (via uv-managed bundled CPython) |
| Node | 22.x (Homebrew) |
| pnpm | not used — npm only for now |
| Docker | 29.x via Colima 0.10.x |
| PostgreSQL | 16-alpine |
| Redis | 7-alpine |

## Filesystem layout

```
~/bridgelyn-mvp/                  # the project
├── .env                          # backend + docker compose env (NOT committed)
├── .env.example                  # template
├── CLAUDE.md                     # rules for every session
├── README.md
├── backend/
│   ├── .venv/                    # uv-managed Python 3.12 venv (NOT committed)
│   ├── apps/                     # Django apps
│   ├── core/ai/                  # LiteLLM wrapper
│   ├── config/settings/          # base, dev, prod
│   └── requirements.txt
├── frontend/
│   ├── .env                      # frontend env (NOT committed)
│   ├── .env.example
│   ├── src/
│   │   ├── app/                  # host shell
│   │   ├── shared/types/         # @bridgelyn/shared-types
│   │   └── modules/              # all federation-ready modules
│   ├── tsconfig.app.json         # path aliases here
│   ├── vite.config.ts            # path aliases here
│   ├── vitest.config.ts          # path aliases here
│   └── eslint.config.js          # boundary rules here
├── infra/
│   └── docker/docker-compose.yml
└── docs/
    ├── DECISIONS.md              # ADRs — append only
    ├── ENVIRONMENT.md            # this file
    ├── FEDERATION-MIGRATION.md   # 1-day playbook
    ├── ROADMAP.md                # phases + open items
    └── SESSION-LOG.md            # history of each session
```

## Standard commands

### Bring up infra (after a fresh boot or `colima stop`)

```bash
colima start                                                    # if Colima stopped
cd ~/bridgelyn-mvp/infra/docker
docker compose --env-file ../../.env up -d
docker ps                                                       # both healthy
```

### Start backend (foreground)

```bash
cd ~/bridgelyn-mvp/backend
source .venv/bin/activate
python manage.py runserver
```

### Start backend (background — for Claude sessions)

```bash
cd ~/bridgelyn-mvp/backend && source .venv/bin/activate
python manage.py runserver 8000 > /tmp/bridgelyn-backend.log 2>&1 &
disown
```

To kill it: `lsof -ti:8000 | xargs kill`

### Start frontend

```bash
cd ~/bridgelyn-mvp/frontend
npm run dev                                                     # foreground
# or background:
npm run dev > /tmp/bridgelyn-frontend.log 2>&1 &
disown
```

To kill it: `lsof -ti:5173 | xargs kill`

### Verification suite

```bash
# Backend
cd ~/bridgelyn-mvp/backend && source .venv/bin/activate
pytest                              # all green, 80%+ coverage

# Frontend
cd ~/bridgelyn-mvp/frontend
npm run lint                        # 0 boundary errors
npm test                            # 14/14 smoke tests
npm run build                       # types + bundle, clean
```

## Env file inventory

### `~/bridgelyn-mvp/.env` (root — Django + docker compose)

```
DJANGO_SECRET_KEY=…
POSTGRES_DB=bridgelyn
POSTGRES_USER=bridgelyn
POSTGRES_PASSWORD=bridgelyn_dev_password
DATABASE_URL=postgres://bridgelyn:bridgelyn_dev_password@localhost:5432/bridgelyn
REDIS_URL=redis://localhost:6379/0
CELERY_BROKER_URL=redis://localhost:6379/1
CELERY_RESULT_BACKEND=redis://localhost:6379/2
CORS_ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
FRONTEND_BASE_URL=http://localhost:5173
JWT_ACCESS_LIFETIME_MINUTES=60
JWT_REFRESH_LIFETIME_DAYS=7
EMAIL_BACKEND=django.core.mail.backends.console.EmailBackend
EMAIL_FROM=no-reply@bridgelyn.in
LITELLM_DEFAULT_MODEL=gemini/gemini-1.5-pro
GEMINI_API_KEY=                  # empty → mock mode
ANTHROPIC_API_KEY=
OPENAI_API_KEY=
DAILY_API_KEY=                   # for Phase 3
GOOGLE_OAUTH_CLIENT_ID=          # SET as of Session 8
LINKEDIN_CLIENT_ID=              # NOT SET
LINKEDIN_CLIENT_SECRET=          # NOT SET
SUPER_ADMIN_INVITE_SECRET=…
```

### `~/bridgelyn-mvp/frontend/.env` (frontend only)

```
VITE_API_BASE_URL=http://localhost:8000/api
VITE_GOOGLE_OAUTH_CLIENT_ID=…    # SET (matches backend)
VITE_LINKEDIN_CLIENT_ID=         # NOT SET
VITE_LINKEDIN_REDIRECT_URI=http://localhost:5173/auth/linkedin/callback
```

## Important gotchas

### `pip` doesn't work in the venv — use `uv pip`

uv creates the venv without pip. To install a new dependency:

```bash
cd ~/bridgelyn-mvp/backend && source .venv/bin/activate
uv pip install <package>
```

### Vite doesn't pick up `.env` changes on the fly always

If you edit `frontend/.env`, Vite usually auto-restarts. If not, manually:

```bash
lsof -ti:5173 | xargs kill && cd ~/bridgelyn-mvp/frontend && npm run dev
```

### Tailwind config changes need a Vite restart

A change to `tailwind.config.js` (e.g. adding a colour shade) may not
propagate through HMR. **Restart Vite** after editing the config.

This bit us in Session 6 — see ADR-008.

### Backend `runserver` does NOT auto-pick up new env vars

If you edit `.env` while the backend is running, **restart it**.

```bash
lsof -ti:8000 | xargs kill && cd ~/bridgelyn-mvp/backend && source .venv/bin/activate && python manage.py runserver
```

### Colima sometimes loses Docker context after macOS reboot

```bash
colima status                       # if "running" is missing
colima start
docker context use colima
```

### When the LinkedIn flow fails with `invalid_redirect_uri`

The redirect URI in `.env` (`VITE_LINKEDIN_REDIRECT_URI`) must match the
LinkedIn developer console exactly — including protocol, port, and trailing
slash. They have to match character-for-character.

### Federation-readiness — don't break it

If you add a file, place it in the right `src/modules/<name>/`. If you add
a new module:

1. Add aliases to `tsconfig.app.json`, `vite.config.ts`, `vitest.config.ts`
2. Add element + rule to `eslint.config.js`
3. Add `index.ts` barrel and `tests/exports.test.*` smoke test

See `CLAUDE.md` for the dependency rules. `npm run lint` will catch
violations.

## How to seed a test user fast

In dev, the email backend is console — verification emails print to the
backend log instead of being sent.

```bash
# Register via API
curl -X POST http://localhost:8000/api/auth/register/student/ \
  -H "Content-Type: application/json" \
  -d '{"email":"you@example.com","full_name":"You","password":"verylongpwd123"}'

# Watch the backend log for the verify-email URL
tail -f /tmp/bridgelyn-backend.log

# Paste the /verify-email?token=… link in a browser, then login at /login
```

Or for a fully privileged admin:

```bash
cd ~/bridgelyn-mvp/backend && source .venv/bin/activate
python manage.py createsuperuser
```

## When Claude is starting a session, the order to read

1. `CLAUDE.md` (auto-loaded)
2. `docs/ROADMAP.md` — where we are
3. `docs/SESSION-LOG.md` — what we've done
4. `docs/DECISIONS.md` — why we did it
5. This file — how to actually run things
