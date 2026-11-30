# Bridgelyn — Deployment (single GCE VM + GitHub Actions CD)

> **Production host is now AWS (ADR-027): see `docs/DEPLOYMENT-AWS.md`.** This
> guide remains the reference for the compose topology, DNS, GitHub settings and
> the migration playbook, and for running the same stack on GCP.

Production runs the **whole stack on one Google Compute Engine VM** in
`asia-south1` (Mumbai) via `infra/docker/docker-compose.prod.yml`. Pushing to
`main` triggers `.github/workflows/deploy.yml`, which builds images, pushes them
to GHCR, and redeploys the VM over SSH — true CD.

This layout is deliberately **portable**: every external dependency is reached
through an env var, so any component can later move to a managed service or its
own host with an `.env.prod` change and no code edit (see *Migration playbook*).

## Topology

```
                 Caddy (auto-TLS, ports 80/443)
   bridgelyn.in ─────────────► frontend (nginx + Vite build)
   api.bridgelyn.in
        /static/* ───────────► shared volume (collectstatic)
        /ws*      ───────────► realtime (FastAPI ASGI, 1 instance)
        else      ───────────► core (Django/gunicorn)
   core ──AI_SERVICE_URL──────► ai (FastAPI, internal)
   worker · beat · consumer ──► postgres + redis
```

Images (built by CI, pulled by the VM): `core`, `ai`, `realtime`, `frontend`.
`worker` / `beat` / `consumer` reuse the `core` image with different commands.

---

## 1. Provision the VM (gcloud)

```bash
gcloud compute addresses create bridgelyn-ip --region=asia-south1
gcloud compute instances create bridgelyn \
  --zone=asia-south1-a \
  --machine-type=e2-standard-2 \         # 2 vCPU / 8 GB (e2-medium/4GB to stretch credit)
  --image-family=ubuntu-2204-lts --image-project=ubuntu-os-cloud \
  --boot-disk-size=30GB --boot-disk-type=pd-ssd \
  --address=bridgelyn-ip \
  --tags=http-server,https-server

# Firewall: allow only 80/443 inbound (SSH via gcloud IAP or your IP).
gcloud compute firewall-rules create allow-web \
  --allow=tcp:80,tcp:443 --target-tags=http-server,https-server
```

On the VM (one-time):

```bash
# Docker + compose plugin
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker "$USER" && newgrp docker

# Clone the repo (read-only deploy key or HTTPS)
git clone https://github.com/JerilJoy1310/BridgeLyn-V2.0.git ~/bridgelyn-mvp
cd ~/bridgelyn-mvp/infra/docker

# Create the prod env file (NEVER committed)
cp .env.prod.example .env.prod && nano .env.prod   # fill secrets
```

Generate `DJANGO_SECRET_KEY` and set `REALTIME_JWT_SECRET` to the **same** value.

---

## 2. DNS

Point all three hostnames at the VM's static IP (A records):

| Host | Type | Value |
|---|---|---|
| `bridgelyn.in` | A | `<VM static IP>` |
| `www.bridgelyn.in` | A | `<VM static IP>` |
| `api.bridgelyn.in` | A | `<VM static IP>` |

Caddy obtains Let's Encrypt certs automatically on first start (needs 80/443
open + DNS resolving). If using Cloudflare, set DNS records to **DNS-only (grey
cloud)** initially so Caddy can complete the HTTP-01 challenge.

---

## 3. GitHub repo configuration

**Secrets** (Settings → Secrets and variables → Actions → Secrets):

| Secret | Value |
|---|---|
| `VM_HOST` | VM static IP |
| `VM_USER` | deploy user (e.g. your gcloud SSH user) |
| `VM_SSH_KEY` | private key whose public half is on the VM |
| `GHCR_PAT` | a GitHub PAT with `read:packages` (VM pulls private images) |

**Variables** (same screen → Variables — these are baked into the public SPA):

| Variable | Value |
|---|---|
| `VITE_GOOGLE_OAUTH_CLIENT_ID` | Google OAuth client ID |
| `VITE_LINKEDIN_CLIENT_ID` | LinkedIn client ID (optional) |

`GITHUB_TOKEN` (auto) handles the CI→GHCR push. Make the GHCR packages private
(default) — the VM authenticates with `GHCR_PAT`. (Or make them public and drop
the `docker login` line.)

---

## 4. First deploy

Trigger CI (push to `main`, or **Actions → Deploy → Run workflow**). It builds +
pushes the four images, then SSHes in and runs `compose pull && up -d`. The
`migrate` one-shot runs `migrate` + `collectstatic` before the app services
start.

Seed demo data once (optional):

```bash
cd ~/bridgelyn-mvp/infra/docker
docker compose --env-file .env.prod -f docker-compose.prod.yml exec core \
  python manage.py seed_demo
```

Verify: `https://bridgelyn.in` (SPA), `https://api.bridgelyn.in/readyz` (200,
db/cache/event_bus ok), `https://api.bridgelyn.in/api/schema/swagger-ui/`.

---

## 5. Backups

`scripts/backup-db.sh` takes a gzipped logical `pg_dump` (portable to any
Postgres) and optionally uploads it offsite. Schedule via cron:

```bash
crontab -e
# 0 2 * * *  /home/<user>/bridgelyn-mvp/scripts/backup-db.sh >> ~/backup.log 2>&1
```

Set `BACKUP_S3_BUCKET` in `.env.prod` (and have `awscli` installed) for offsite
copies to R2/S3.

---

## Migration playbook — splitting components out later

The stack is built so each piece moves independently. Nothing in application
code hardcodes a host; everything resolves an env var.

### → Managed Postgres (Cloud SQL / RDS / Neon)
1. Create the managed instance; load the latest dump:
   `gunzip -c bridgelyn-<ts>.sql.gz | psql "<managed DATABASE_URL>"`
2. In `.env.prod`, set `DATABASE_URL` to the managed connection string (keep
   `?sslmode=require`).
3. Delete the `postgres` service (and its `depends_on`) from
   `docker-compose.prod.yml`; `up -d`. **No code change.**

### → Managed Redis (Memorystore / ElastiCache / Upstash)
1. Provision with **`noeviction`** (broker/bus correctness).
2. Repoint `REDIS_URL`, `CELERY_BROKER_URL`, `CELERY_RESULT_BACKEND`,
   `EVENT_BUS_URL`, `REALTIME_EVENT_BUS_URL` in `.env.prod`.
3. Delete the `redis` service; `up -d`. **No data migration** — Redis holds only
   cache + transient broker/stream; the durable event source of truth is the
   Postgres outbox table (ADR-015).

### → A satellite to its own host / Cloud Run / k8s
- **ai**: deploy the `ai` image elsewhere, set `AI_SERVICE_URL` on core to its
  URL, remove the local `ai` service.
- **realtime**: deploy the `realtime` image elsewhere (still 1 instance until a
  pub/sub backplane exists), point the SPA's `VITE_REALTIME_URL` at it.
- **frontend**: repoint DNS to a CDN/Firebase, or run the `frontend` image on
  Cloud Run. Remove it from the VM compose; Caddy can drop the apex block.

### → Media
Already external (R2/S3 via `USE_S3`). Nothing to move.

---

## Notes / open items

- **Realtime is single-instance** (in-memory hub). Do not scale `realtime` > 1.
- **Redis** runs `--maxmemory-policy noeviction` so broker/bus entries are never
  dropped.
- **SMTP** must be set (`EMAIL_*`) for verification/notification emails.
- **CSP** is documented in `settings/prod.py` but not enforced — add `django-csp`
  before public launch.
- **Static** is served by Caddy from the `static_data` volume; set `USE_S3` for
  staticfiles if you'd rather serve admin/swagger assets from the CDN.
