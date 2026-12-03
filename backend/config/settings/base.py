"""
Base Django settings for Bridgelyn.

Shared by dev and prod. Environment-specific overrides live in dev.py / prod.py.
"""
from datetime import timedelta
from pathlib import Path

import environ

from core.observability.log import build_logging_config
from core.storage import build_storages_config

BASE_DIR = Path(__file__).resolve().parent.parent.parent
PROJECT_ROOT = BASE_DIR.parent

env = environ.Env(
    DJANGO_DEBUG=(bool, False),
)
environ.Env.read_env(PROJECT_ROOT / ".env")

SECRET_KEY = env("DJANGO_SECRET_KEY", default="dev-insecure-replace-me")
DEBUG = env.bool("DJANGO_DEBUG", default=False)
ALLOWED_HOSTS = env.list("DJANGO_ALLOWED_HOSTS", default=["localhost", "127.0.0.1"])

# ------------------------------------------------------------------------
# Applications
# ------------------------------------------------------------------------
DJANGO_APPS = [
    "django.contrib.admin",
    "django.contrib.auth",
    "django.contrib.contenttypes",
    "django.contrib.sessions",
    "django.contrib.messages",
    "django.contrib.staticfiles",
    "django.contrib.postgres",  # full-text search for talent discovery (Phase 5)
]

THIRD_PARTY_APPS = [
    "rest_framework",
    "rest_framework_simplejwt",
    "rest_framework_simplejwt.token_blacklist",
    "corsheaders",
    "django_filters",
    "drf_spectacular",
    "django_otp",
    "django_otp.plugins.otp_totp",
    "django_celery_beat",
    "django_extensions",
    "django_prometheus",  # /metrics export + request instrumentation (ADR-018)
    "axes",  # account lockout — must come AFTER django.contrib.auth
]

LOCAL_APPS = [
    "apps.accounts",
    "apps.students",
    "apps.mentors",
    "apps.recruiters",
    "apps.admin_panel",
    "apps.jo_ai",
    "apps.ats",
    "apps.events",
    "apps.mentorship",
    "apps.gamification",
    "apps.notifications",
    "apps.feed",
    "apps.showcase",
    "apps.jobs",
    "apps.verification",
    "apps.initiatives",
    "apps.discovery",
    "apps.assessments",
    "apps.newsroom",
    "apps.conferences",
    "apps.support",
    "apps.community",
    "apps.learning",
    "apps.research",
]

INSTALLED_APPS = DJANGO_APPS + THIRD_PARTY_APPS + LOCAL_APPS

# ------------------------------------------------------------------------
# Middleware
# ------------------------------------------------------------------------
MIDDLEWARE = [
    # Health probes answer before host validation (container probes use
    # localhost, which production ALLOWED_HOSTS rightly excludes).
    "core.observability.health.HealthProbeMiddleware",
    # Prometheus request timing starts here — first after the probes.
    "django_prometheus.middleware.PrometheusBeforeMiddleware",
    "corsheaders.middleware.CorsMiddleware",
    "django.middleware.security.SecurityMiddleware",
    "django.contrib.sessions.middleware.SessionMiddleware",
    "django.middleware.common.CommonMiddleware",
    "django.middleware.csrf.CsrfViewMiddleware",
    "django.contrib.auth.middleware.AuthenticationMiddleware",
    "django_otp.middleware.OTPMiddleware",
    "django.contrib.messages.middleware.MessageMiddleware",
    "django.middleware.clickjacking.XFrameOptionsMiddleware",
    # Axes must come after AuthenticationMiddleware so request.user is set; it
    # records nothing on the response, so the Prometheus After middleware can
    # sit outside it without affecting lockout (verified by the rate-limit /
    # lockout tests in apps/accounts/tests/test_security.py). See ADR-018.
    "axes.middleware.AxesMiddleware",
    # Prometheus request timing ends here — must be the LAST middleware.
    "django_prometheus.middleware.PrometheusAfterMiddleware",
]

# ------------------------------------------------------------------------
# Authentication backends — axes must come FIRST so failed attempts count.
# ------------------------------------------------------------------------
AUTHENTICATION_BACKENDS = [
    "axes.backends.AxesStandaloneBackend",
    "django.contrib.auth.backends.ModelBackend",
]

# ------------------------------------------------------------------------
# django-axes — account lockout configuration
# ------------------------------------------------------------------------
AXES_ENABLED = True
AXES_FAILURE_LIMIT = 5             # 5 failed attempts...
AXES_COOLOFF_TIME = 0.25           # ...locks for 15 minutes (0.25 hours)
AXES_LOCKOUT_PARAMETERS = [["username", "ip_address"]]
AXES_RESET_ON_SUCCESS = True
AXES_HANDLER = "axes.handlers.cache.AxesCacheHandler"

ROOT_URLCONF = "config.urls"

TEMPLATES = [
    {
        "BACKEND": "django.template.backends.django.DjangoTemplates",
        "DIRS": [BASE_DIR / "templates"],
        "APP_DIRS": True,
        "OPTIONS": {
            "context_processors": [
                "django.template.context_processors.request",
                "django.contrib.auth.context_processors.auth",
                "django.contrib.messages.context_processors.messages",
            ],
        },
    },
]

WSGI_APPLICATION = "config.wsgi.application"
ASGI_APPLICATION = "config.asgi.application"

# ------------------------------------------------------------------------
# Database
# ------------------------------------------------------------------------
DATABASES = {
    "default": env.db_url(
        "DATABASE_URL",
        default="postgres://bridgelyn:bridgelyn_dev_password@localhost:5432/bridgelyn",
    ),
}

# ------------------------------------------------------------------------
# Auth
# ------------------------------------------------------------------------
AUTH_USER_MODEL = "accounts.User"

AUTH_PASSWORD_VALIDATORS = [
    {"NAME": "django.contrib.auth.password_validation.UserAttributeSimilarityValidator"},
    {"NAME": "django.contrib.auth.password_validation.MinimumLengthValidator", "OPTIONS": {"min_length": 10}},
    {"NAME": "django.contrib.auth.password_validation.CommonPasswordValidator"},
    {"NAME": "django.contrib.auth.password_validation.NumericPasswordValidator"},
]

PASSWORD_HASHERS = [
    "django.contrib.auth.hashers.Argon2PasswordHasher",
    "django.contrib.auth.hashers.PBKDF2PasswordHasher",
]

# ------------------------------------------------------------------------
# DRF + JWT
# ------------------------------------------------------------------------
REST_FRAMEWORK = {
    "DEFAULT_AUTHENTICATION_CLASSES": (
        "apps.accounts.authentication.CookieJWTAuthentication",
    ),
    "DEFAULT_PERMISSION_CLASSES": (
        "rest_framework.permissions.IsAuthenticated",
    ),
    "DEFAULT_FILTER_BACKENDS": (
        "django_filters.rest_framework.DjangoFilterBackend",
    ),
    "DEFAULT_SCHEMA_CLASS": "drf_spectacular.openapi.AutoSchema",
    "DEFAULT_PAGINATION_CLASS": "rest_framework.pagination.PageNumberPagination",
    "PAGE_SIZE": 20,
}

SIMPLE_JWT = {
    "ACCESS_TOKEN_LIFETIME": timedelta(minutes=env.int("JWT_ACCESS_LIFETIME_MINUTES", default=60)),
    "REFRESH_TOKEN_LIFETIME": timedelta(days=env.int("JWT_REFRESH_LIFETIME_DAYS", default=7)),
    "ROTATE_REFRESH_TOKENS": True,
    "BLACKLIST_AFTER_ROTATION": True,
    "AUTH_HEADER_TYPES": ("Bearer",),
    "USER_ID_FIELD": "id",
    "USER_ID_CLAIM": "user_id",
    "TOKEN_OBTAIN_SERIALIZER": "apps.accounts.serializers.BridgelynTokenObtainPairSerializer",
}

SPECTACULAR_SETTINGS = {
    "TITLE": "Bridgelyn API",
    "DESCRIPTION": "AI-Powered Student Operating System — REST API",
    "VERSION": "0.1.0",
    "SERVE_INCLUDE_SCHEMA": False,
    "COMPONENT_SPLIT_REQUEST": True,
}

# ------------------------------------------------------------------------
# CORS
# ------------------------------------------------------------------------
CORS_ALLOWED_ORIGINS = env.list(
    "CORS_ALLOWED_ORIGINS",
    default=["http://localhost:5173", "http://127.0.0.1:5173"],
)
CORS_ALLOW_CREDENTIALS = True
CORS_ALLOW_HEADERS = [
    "accept",
    "authorization",
    "content-type",
    "user-agent",
    "x-csrftoken",
    "x-requested-with",
]
CSRF_TRUSTED_ORIGINS = env.list(
    "CSRF_TRUSTED_ORIGINS",
    default=["http://localhost:5173", "http://127.0.0.1:5173"],
)
CSRF_COOKIE_HTTPONLY = False  # frontend must read it to mirror in X-CSRFToken header
CSRF_COOKIE_SAMESITE = "Lax"

# Cross-subdomain cookie sharing — SPA on the apex (bridgelyn.in), API on a
# subdomain (api.bridgelyn.in). Default None = host-only cookies (dev). In prod
# set all three to ".bridgelyn.in" so the SPA can read the CSRF token and the
# API auth cookies are shared across subdomains. AUTH_COOKIE_DOMAIN is consumed
# by apps.accounts.authentication for the JWT cookies.
AUTH_COOKIE_DOMAIN = env("AUTH_COOKIE_DOMAIN", default=None)
CSRF_COOKIE_DOMAIN = env("CSRF_COOKIE_DOMAIN", default=None)
SESSION_COOKIE_DOMAIN = env("SESSION_COOKIE_DOMAIN", default=None)

# ------------------------------------------------------------------------
# Celery
# ------------------------------------------------------------------------
CELERY_BROKER_URL = env("CELERY_BROKER_URL", default="redis://localhost:6379/1")
CELERY_RESULT_BACKEND = env("CELERY_RESULT_BACKEND", default="redis://localhost:6379/2")
CELERY_TIMEZONE = "Asia/Kolkata"
CELERY_BEAT_SCHEDULER = "django_celery_beat.schedulers:DatabaseScheduler"

# ------------------------------------------------------------------------
# Event bus (ADR-014) — transactional outbox + Redis Streams
# ------------------------------------------------------------------------
# Dedicated Redis DB (0=cache, 1=celery broker, 2=celery result, 3=bus) so a
# stream backlog can't evict cache entries or vice versa.
EVENT_BUS_URL = env("EVENT_BUS_URL", default="redis://localhost:6379/3")
EVENT_BUS_STREAM = env("EVENT_BUS_STREAM", default="bridgelyn:events")
# Approximate cap so the stream can't grow unbounded; oldest events are trimmed.
EVENT_BUS_MAXLEN = env.int("EVENT_BUS_MAXLEN", default=100_000)
# Relay parks a row as FAILED after this many publish attempts.
EVENT_OUTBOX_MAX_ATTEMPTS = env.int("EVENT_OUTBOX_MAX_ATTEMPTS", default=5)

# Periodic safety-net relay (the on-commit nudge handles the happy path).
CELERY_BEAT_SCHEDULE = {
    "relay-outbox-events": {
        "task": "apps.events.tasks.relay_outbox_events",
        "schedule": env.float("EVENT_RELAY_INTERVAL_SECONDS", default=10.0),
    },
    # Mentorship (Phase 3): emit 24h/1h session reminders + auto-flag no-shows.
    "mentorship-session-reminders": {
        "task": "apps.mentorship.tasks.send_session_reminders",
        "schedule": env.float("MENTORSHIP_REMINDER_INTERVAL_SECONDS", default=300.0),
    },
    "mentorship-no-show-sweep": {
        "task": "apps.mentorship.tasks.flag_no_show_sessions",
        "schedule": env.float("MENTORSHIP_NO_SHOW_INTERVAL_SECONDS", default=900.0),
    },
    # Newsroom (Phase 5): generate the default story set periodically (daily).
    "newsroom-generate-stories": {
        "task": "apps.newsroom.tasks.generate_daily_stories",
        "schedule": env.float("NEWSROOM_INTERVAL_SECONDS", default=86400.0),
    },
}

# How long after a confirmed session's end before it's auto-flagged no-show.
MENTORSHIP_NO_SHOW_GRACE_HOURS = env.float("MENTORSHIP_NO_SHOW_GRACE_HOURS", default=2.0)

# ------------------------------------------------------------------------
# Cache
# ------------------------------------------------------------------------
CACHES = {
    "default": {
        "BACKEND": "django.core.cache.backends.redis.RedisCache",
        "LOCATION": env("REDIS_URL", default="redis://localhost:6379/0"),
    }
}

# ------------------------------------------------------------------------
# Email
# ------------------------------------------------------------------------
EMAIL_BACKEND = env("EMAIL_BACKEND", default="django.core.mail.backends.console.EmailBackend")
DEFAULT_FROM_EMAIL = env("EMAIL_FROM", default="no-reply@bridgelyn.in")

# Research hub (ADR-029): OpenAlex asks callers to identify themselves.
OPENALEX_MAILTO = env("OPENALEX_MAILTO", default="no-reply@bridgelyn.in")
OPENALEX_TIMEOUT = env.float("OPENALEX_TIMEOUT", default=8.0)
EMAIL_HOST = env("EMAIL_HOST", default="")
EMAIL_PORT = env.int("EMAIL_PORT", default=587)
EMAIL_HOST_USER = env("EMAIL_HOST_USER", default="")
EMAIL_HOST_PASSWORD = env("EMAIL_HOST_PASSWORD", default="")
EMAIL_USE_TLS = env.bool("EMAIL_USE_TLS", default=True)

# ------------------------------------------------------------------------
# AI layer (LiteLLM)
# ------------------------------------------------------------------------
LITELLM_DEFAULT_MODEL = env("LITELLM_DEFAULT_MODEL", default="gemini/gemini-1.5-pro")

# AI satellite service (ADR-014). Empty = in-process LLM path (default,
# unchanged behaviour). When set, core delegates chat completions to the
# FastAPI satellite with a circuit breaker and in-process fallback.
AI_SERVICE_URL = env("AI_SERVICE_URL", default="")
AI_SERVICE_TIMEOUT = env.float("AI_SERVICE_TIMEOUT", default=15.0)
AI_SERVICE_FAILURE_THRESHOLD = env.int("AI_SERVICE_FAILURE_THRESHOLD", default=3)
AI_SERVICE_RESET_SECONDS = env.float("AI_SERVICE_RESET_SECONDS", default=30.0)

# ------------------------------------------------------------------------
# Observability (ADR-016)
# ------------------------------------------------------------------------
# Structured JSON logs when LOG_JSON=true (prod default); console otherwise.
LOG_LEVEL = env("LOG_LEVEL", default="INFO")
LOGGING = build_logging_config(json=env.bool("LOG_JSON", default=False), level=LOG_LEVEL)

# Sentry is a no-op unless SENTRY_DSN is set (see prod.py — only prod inits it).
SENTRY_DSN = env("SENTRY_DSN", default="")
SENTRY_ENVIRONMENT = env("SENTRY_ENVIRONMENT", default="production")
SENTRY_RELEASE = env("SENTRY_RELEASE", default="") or None
SENTRY_TRACES_SAMPLE_RATE = env.float("SENTRY_TRACES_SAMPLE_RATE", default=0.0)

# ------------------------------------------------------------------------
# Video sessions (Daily.co) — Phase 3, F-MNT-01
# ------------------------------------------------------------------------
# Empty key = mock mode: a placeholder room URL is returned so the booking
# flow is demoable without a Daily.co account (ADR-005 philosophy).
DAILY_API_KEY = env("DAILY_API_KEY", default="")
DAILY_DOMAIN = env("DAILY_DOMAIN", default="")
DAILY_API_TIMEOUT = env.float("DAILY_API_TIMEOUT", default=10.0)

# ------------------------------------------------------------------------
# Frontend
# ------------------------------------------------------------------------
FRONTEND_BASE_URL = env("FRONTEND_BASE_URL", default="http://localhost:5173")

# ------------------------------------------------------------------------
# i18n / static
# ------------------------------------------------------------------------
LANGUAGE_CODE = "en-in"
TIME_ZONE = "Asia/Kolkata"
USE_I18N = True
USE_TZ = True

STATIC_URL = "static/"
STATIC_ROOT = BASE_DIR / "staticfiles"
MEDIA_URL = "media/"
MEDIA_ROOT = BASE_DIR / "media"

# ------------------------------------------------------------------------
# Object storage (ADR-017) — S3 / Cloudflare R2 for media, FS fallback in dev
# ------------------------------------------------------------------------
USE_S3 = env.bool("USE_S3", default=False)
STORAGES = build_storages_config(use_s3=USE_S3)

if USE_S3:
    # django-storages S3 backend (AWS S3 or any S3-compatible store like R2).
    AWS_ACCESS_KEY_ID = env("AWS_ACCESS_KEY_ID", default="")
    AWS_SECRET_ACCESS_KEY = env("AWS_SECRET_ACCESS_KEY", default="")
    AWS_STORAGE_BUCKET_NAME = env("AWS_STORAGE_BUCKET_NAME", default="")
    AWS_S3_REGION_NAME = env("AWS_S3_REGION_NAME", default="auto")
    # R2 / non-AWS S3 endpoint, e.g. https://<account>.r2.cloudflarestorage.com
    AWS_S3_ENDPOINT_URL = env("AWS_S3_ENDPOINT_URL", default="") or None
    # CDN/public host serving the bucket (kept off the bucket URL when set).
    AWS_S3_CUSTOM_DOMAIN = env("AWS_S3_CUSTOM_DOMAIN", default="") or None
    AWS_S3_FILE_OVERWRITE = False        # never silently clobber an upload
    AWS_DEFAULT_ACL = None               # rely on bucket policy, not per-object ACLs
    AWS_QUERYSTRING_AUTH = env.bool("AWS_QUERYSTRING_AUTH", default=True)
    AWS_S3_SIGNATURE_VERSION = "s3v4"
    if AWS_S3_CUSTOM_DOMAIN:
        MEDIA_URL = f"https://{AWS_S3_CUSTOM_DOMAIN}/"

DEFAULT_AUTO_FIELD = "django.db.models.BigAutoField"

# ------------------------------------------------------------------------
# Social OAuth
# ------------------------------------------------------------------------
GOOGLE_OAUTH_CLIENT_ID = env("GOOGLE_OAUTH_CLIENT_ID", default="")
LINKEDIN_CLIENT_ID = env("LINKEDIN_CLIENT_ID", default="")
LINKEDIN_CLIENT_SECRET = env("LINKEDIN_CLIENT_SECRET", default="")

# ------------------------------------------------------------------------
# Super Admin
# ------------------------------------------------------------------------
SUPER_ADMIN_INVITE_SECRET = env("SUPER_ADMIN_INVITE_SECRET", default="change-me")
