# Bridgelyn

> Connecting Ambition With Experience — the AI-Powered Student Operating System.

Monorepo for the Bridgelyn MVP: Django REST Framework backend + React (Vite) frontend, PostgreSQL, Redis, Celery, and a model-agnostic AI layer via LiteLLM.

## Repository layout

```
bridgelyn-mvp/
├── backend/              Django REST API (DRF + SimpleJWT + LiteLLM)
├── frontend/             React (Vite + TS + Tailwind + RTK Query)
├── infra/
│   └── docker/           docker-compose for Postgres + Redis
├── docs/                 Engineering docs, ADRs, codemaps
├── .env.example          Template — copy to .env at repo root
└── .gitignore
```

## Quick start (local dev)

### 0. Prereqs

- macOS / Linux
- Docker + Docker Compose (Colima is fine on macOS)
- Python 3.12
- Node 20+

### 1. Spin up Postgres + Redis

```bash
cp .env.example .env          # then edit secrets/keys
cd infra/docker && docker compose --env-file ../../.env up -d
```

### 2. Backend

```bash
cd backend
python3.12 -m venv .venv
source .venv/bin/activate
pip install -r requirements.txt
python manage.py migrate
python manage.py runserver
```

API will be at <http://localhost:8000/api/>; OpenAPI docs at <http://localhost:8000/api/schema/swagger-ui/>.

### 3. Frontend

```bash
cd frontend
npm install
npm run dev
```

UI at <http://localhost:5173>.

## User personas

| Persona | Login portal | Permissions |
|---|---|---|
| Student | `/login` | profile, AI, mentorship, projects, applications |
| Mentor | `/mentor/login` | sessions, endorsements, calendar |
| Recruiter | `/recruiter/login` | talent search, candidate profiles, job posts |
| Super Admin | `/admin/login` | full CRUD, mentor verification, moderation, flags |

## Build phases

- **Phase 1 (current):** Auth + role routing for all 4 personas
- **Phase 2:** Jo AI (LiteLLM) + ATS resume intelligence
- **Phase 3:** Mentorship sessions + scheduling
- **Phase 4:** Verified identity + projects hub
- **Phase 5:** OCEAN psychometrics + visibility + talent discovery

Payments come last (post-MVP).

## License

Proprietary — CONFIDENTIAL.
