"""Development settings."""
from core.observability.log import build_logging_config

from .base import *  # noqa: F401, F403

DEBUG = True

INTERNAL_IPS = ["127.0.0.1", "localhost"]

# Console email backend so we can read magic links and verification emails in logs
EMAIL_BACKEND = "django.core.mail.backends.console.EmailBackend"

# Allow all CORS during dev for convenience
CORS_ALLOW_ALL_ORIGINS = True

# Human-readable console logs; app/core loggers at DEBUG for local visibility.
LOGGING = build_logging_config(json=False, level="DEBUG")
