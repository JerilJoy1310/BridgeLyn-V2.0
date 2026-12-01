# Bridgelyn — Deployment on AWS (one EC2 server + GitHub Actions CD)

Production runs the **whole stack on one EC2 server in Mumbai (`ap-south-1`)**
from `infra/docker/docker-compose.prod.yml`: Caddy, the SPA, Django, Celery
worker + beat, the event consumer, AI, realtime, Postgres and Redis (ADR-027).
Terraform in `infra/aws/` creates the server; `.github/workflows/deploy.yml`
deploys to it over SSH on every push to `main` (tests gate every deploy).

**Live now (since 2026-11-30):** Sydney (`ap-southeast-2`), `m7i-flex.large`,
running on AWS Free-plan credits; DNS at Hostinger; public (the private preview
below was on for the first day). The Mumbai / `t3a.large` defaults below apply
to an account that allows them (see *Which AWS account*).

The compose stack, topology and migration playbook are the same as the GCP
setup in `docs/DEPLOYMENT.md`; this file covers what is AWS-specific.

## What `infra/aws` creates

| Piece | Detail |
|---|---|
| Server | `t3a.large` (2 vCPU, 8 GiB, x86), Ubuntu 24.04, 40 GiB gp3 disk (encrypted), IMDSv2, 2 GB swap, Docker with log rotation |
| Fixed IP | Elastic IP. DNS records and the `VM_HOST` secret point here |
| Network | Own VPC + public subnet. Firewall: 80/443 open, 22 key-only (GitHub runners deploy over SSH) |
| Identity | IAM role on the server: Session Manager (console shell, no SSH key) + S3 access. No access keys stored anywhere |
| Uploads | Private S3 bucket `bridgelyn-media-<account>`; `USE_S3=true` with blank keys, so django-storages uses the IAM role. Versioned (deleted files recoverable for 30 days); served with signed URLs |
| Backups | Nightly `pg_dump` at 02:00 IST to `bridgelyn-backups-<account>` (kept 30 days; the server can add dumps but not delete them) + daily disk snapshots at 02:30 IST (last 7) |
| Self-healing | Alarm → auto-recover on AWS hardware faults; alarm → reboot if the OS stops answering for 5 minutes |
| Billing alert | Monthly budget (US$60 in Mumbai, US$100 elsewhere), counted **before credits** so it also warns when free credits are running out: e-mail at 80% actual and when the forecast passes 100% |
| Terraform state | S3 bucket `bridgelyn-tfstate-<account>` (versioned, locked) |

Rough cost: **about US$45/month** on-demand. The server is ~US$36 of that
(`t3a.large` in Mumbai is about $0.0493/hour); the rest is the disk, the
public IPv4 address, snapshots and S3.

First boot (`infra/aws/user_data.sh.tftpl`) installs Docker, creates the
`deploy` user, clones this repo to `/home/deploy/bridgelyn-mvp`, writes
`infra/docker/.env.prod` with fresh secrets (`scripts/gen-env-prod.sh`) and
schedules the backup. Log: `/var/log/bridgelyn-setup.log`.

---

## First-time setup (about 30 minutes)

**0. Merge to `main` first.** The server checks out `main`, and the first boot
runs `scripts/gen-env-prod.sh` from it.

**1. Create the server.** AWS console → CloudShell (the `>_` icon at the top),
then run:

```bash
bash <(curl -fsSL https://raw.githubusercontent.com/JerilJoy1310/BridgeLyn-V2.0/main/infra/aws/bootstrap.sh) you@example.com
```

The e-mail gets billing alerts (optional). The script installs Terraform,
creates the deploy SSH key (also saved encrypted in Parameter Store as
`/bridgelyn/deploy-ssh-key`), shows the plan and asks for `yes`. At the end it
prints the server IP, the DNS records, the GitHub secrets and the private key.

**Which AWS account.** The server goes to Mumbai when the account allows it.
Accounts made with the *new AWS experience* (projects, social sign-in) are
locked by AWS to one Region chosen from the contact address (India → Sydney,
`ap-southeast-2`); the script detects this and uses that Region instead, which
works but is slower for Indian users and costs more (~US$80/month). For Mumbai,
use an account made with **Sign up for AWS (advanced)**. Either way the
account must be on the **Paid plan**: the Free plan only runs small instance
types (or run with `BRIDGELYN_INSTANCE_TYPE=m7i-flex.large`, which is
Free-tier eligible, while credits last).

**Running on Free-plan credits only.** Use the `m7i-flex.large` command. In
Sydney that size uses roughly US$96/month of credit, so US$100 lasts about a
month and US$200 about two. The budget e-mail arrives at US$80 of usage. When
the credits (or the 6-month free period) run out, AWS stops the account's
services and the site goes offline; upgrading to the Paid plan within 90 days
restores everything.

**2. DNS.** At the domain's DNS host (Hostinger today: hPanel → Domains →
`bridgelyn.in` → DNS / Nameservers, with Hostinger's own nameservers), add three
A records and remove any other A, AAAA or CNAME record on the same names. If
the domain ever moves to Cloudflare, set the records to **DNS only (grey
cloud)** so Caddy can issue its Let's Encrypt certificates:

| Name | Type | Value |
|---|---|---|
| `bridgelyn.in` | A | server IP |
| `www` | A | server IP |
| `api` | A | server IP |

**3. GitHub secrets.** Repo → Settings → Secrets and variables → Actions:

| Secret | Value |
|---|---|
| `VM_HOST` | server IP |
| `VM_USER` | `deploy` |
| `VM_SSH_KEY` | the private key the script printed, `BEGIN` and `END` lines included |
| `GHCR_PAT` | GitHub token (classic) with `read:packages`; not needed if the GHCR packages are public |
| `SITE_PASSWORD` | Optional **private preview**: while set, the website asks for user `bridgelyn` and this password |
| `LINKEDIN_CLIENT_SECRET` | Optional, for LinkedIn sign-in (with the variable below) |

Optional variables (same screen → **Variables** tab): `VITE_GOOGLE_OAUTH_CLIENT_ID`,
`VITE_LINKEDIN_CLIENT_ID`. Each deploy bakes them into the website and writes
them into the server's `.env.prod`, so the API accepts the same sign-ins. While
one is unset, its sign-in button is hidden. See *Turn on Google sign-in*.

**4. Deploy.** Wait ~5 minutes after step 1 (first boot), then GitHub →
Actions → Deploy → Run workflow (`main`). Tests, image builds and the deploy
take about 15 minutes.

**5. Check.** `https://bridgelyn.in`, `https://api.bridgelyn.in/readyz` (200:
db/cache/event bus ok), `https://api.bridgelyn.in/api/schema/swagger-ui/`.

Optional demo logins: add a repository secret `DEMO_PASSWORD` (Settings →
Secrets and variables → Actions; at least 10 characters, letters, numbers and
dashes), then Actions → **Demo accounts** → Run workflow. It creates or resets
`student@demo.test`, `mentor@demo.test` and `recruiter@demo.test` with that
password, which is never printed (this repo's logs are public). Tick "sample
data" only if DemoCo's two sample jobs and a sample event should be on the live
site too. Re-run it to change the password. The command it runs:

```bash
cd ~/bridgelyn-mvp/infra/docker
docker compose --env-file .env.prod -f docker-compose.prod.yml exec -T \
  -e DEMO_PASSWORD='...' core python manage.py seed_demo --accounts-only
```

Without `DEMO_PASSWORD`, `seed_demo` refuses to run outside DEBUG: the local
default password is published in this repo.

---

## Operate the server

Shell: EC2 console → Instances → `bridgelyn` → **Connect → Session Manager**
(or `aws ssm start-session --region ap-southeast-2 --target <instance-id>` for
the live Sydney server), then:

```bash
sudo -iu deploy
cd ~/bridgelyn-mvp/infra/docker
DC="docker compose --env-file .env.prod -f docker-compose.prod.yml"
$DC ps                 # service status
$DC logs -f core       # tail a service
$DC restart caddy      # e.g. retry certificates after a DNS fix
```

SSH also works with the deploy key:
`ssh -i ~/.ssh/bridgelyn_deploy deploy@<server IP>`.

### Private preview (only you can see the site)

With the `SITE_PASSWORD` secret set, every deploy writes
`infra/docker/caddy/site-lock.caddy`: Caddy then asks for a username
(`bridgelyn`) and that password on `bridgelyn.in` and `www`, and adds
`X-Robots-Tag: noindex`. HTTPS certificates are unaffected. The API host stays
reachable because the app calls it from the browser; its data still needs a
login. **To go public:** delete the secret, then Actions → Deploy → Run
workflow (the lock file is removed and Caddy reloads without downtime).

### Turn on Google sign-in

Google needs a **client ID** that names the site as allowed. About five minutes,
in any Google account:

1. Google Cloud console → **Google Auth Platform → Branding**: register the app
   (name `Bridgelyn`, support e-mail, audience **External**). Then fill *App
   domain*: home page `https://bridgelyn.in`, privacy policy
   `https://bridgelyn.in/privacy`, terms `https://bridgelyn.in/terms`, and add
   `bridgelyn.in` under *Authorized domains*. Google keeps **Publish app**
   disabled until the home page and privacy policy links are set.
2. **Clients → Create client** → type **Web application** → **Authorized
   JavaScript origins**: `https://bridgelyn.in` and `https://www.bridgelyn.in`
   (add `http://localhost:5173` for local dev). No redirect URIs needed. Create,
   then copy the client ID (`…apps.googleusercontent.com`).
3. **Audience → Publish app**, so any Google account can sign in (while in
   testing mode only the accounts under *Test users* can, which is fine for
   trying it). The basic sign-in scopes need no Google review.
4. GitHub → repo → Settings → Secrets and variables → Actions → **Variables** →
   New repository variable `VITE_GOOGLE_OAUTH_CLIENT_ID` = the client ID. It is
   public by design, so a variable rather than a secret.
5. Actions → Deploy → Run workflow. The button appears on the student and
   recruiter sign-in pages and on student sign-up (mentors use LinkedIn or the
   application). New origins can take a few minutes to work at Google.

LinkedIn works the same way: an app at developer.linkedin.com with redirect URL
`https://bridgelyn.in/auth/linkedin/callback`, then the variable
`VITE_LINKEDIN_CLIENT_ID` and the secret `LINKEDIN_CLIENT_SECRET`.

### Turn on the real services

The server starts in verify-first mode: e-mail prints to the logs, AI runs in
mock mode, social sign-in waits for its client IDs (above); uploads already go
to S3. Edit `~/bridgelyn-mvp/infra/docker/.env.prod` (SMTP, `GEMINI_API_KEY` or
another provider key, `SENTRY_DSN`, `DAILY_*`), then `$DC up -d`. Deploys only
set the social sign-in keys from GitHub; nothing else in the file is touched,
and re-running the first-boot script never overwrites it.

### Backups and restore

- Dumps: `~/bridgelyn-mvp/infra/docker/backups/` (14 days) and
  `s3://bridgelyn-backups-<account>/db/` (30 days). Log: `~/backup.log`.
  Run one now: `~/bridgelyn-mvp/scripts/backup-db.sh`.
- Restore a dump into an empty database:
  ```bash
  aws s3 cp s3://bridgelyn-backups-<account>/db/<file>.sql.gz .
  gunzip -c <file>.sql.gz | $DC exec -T postgres sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"'
  ```
- Whole-disk restore: EC2 → Snapshots → pick a day → Create volume.

### Resize or change the server

Re-run the CloudShell command at any time; it shows what would change and asks
first. To resize, change `instance_type` in `infra/aws/variables.tf` (for
example `t3a.xlarge`), merge, and re-run: the server stops, resizes and starts
again with the same IP and data (a few minutes of downtime). Moving Postgres or
Redis to RDS / ElastiCache later follows the migration playbook in
`docs/DEPLOYMENT.md`.

### Tear down

Termination protection is on by design. To remove everything: set
`termination_protection = false`, apply, empty the two buckets, then
`terraform destroy`.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Deploy job: `missing server host` | The `VM_*` secrets aren't set (step 3) |
| Deploy job: `ssh: handshake failed` | `VM_SSH_KEY` incomplete (paste the whole key, `BEGIN` and `END` lines included), the key was replaced on the server but not in the secret, or first boot still running (wait 5 minutes) |
| Deploy job: `.env.prod: no such file` | First boot failed: read `/var/log/bridgelyn-setup.log` via Session Manager |
| Browser certificate error | DNS doesn't point at the server yet, an old AAAA/CNAME record is left on the name, or a Cloudflare proxy is on (must be DNS only); then `$DC restart caddy` |
| `terraform apply`: vCPU limit or account verification | New AWS accounts: wait for verification, or Service Quotas → raise "Running On-Demand Standard instances" |
| `not eligible for Free Tier` | Account is on the Free plan: upgrade to the Paid plan (credits are kept), or re-run with `BRIDGELYN_INSTANCE_TYPE=m7i-flex.large` |
| `can't create resources in ap-south-1` | New-AWS-experience account outside its Region: run the command from a CloudShell in the project's Region, or set `BRIDGELYN_REGION` |
| No Google button on the sign-in page | The `VITE_GOOGLE_OAUTH_CLIENT_ID` variable isn't set (or no deploy since): see *Turn on Google sign-in* |
| Google pop-up says the origin isn't allowed | Add both `https://bridgelyn.in` and `https://www.bridgelyn.in` to the client's Authorized JavaScript origins, then wait a few minutes |
| Google: "access blocked" for other accounts | The app is still in testing mode: Google Auth Platform → Audience → Publish app |
