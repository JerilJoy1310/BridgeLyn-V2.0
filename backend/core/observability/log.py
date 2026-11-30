"""Logging configuration builder (ADR-016).

Dev keeps human-readable console logs; prod emits one JSON object per line so a
log shipper (CloudWatch, Loki, Datadog, …) can index fields without regex
parsing. Build the ``LOGGING`` dict with :func:`build_logging_config` and assign
it in the appropriate settings module.

JSON is intentionally opt-in via the ``json`` flag rather than keyed off DEBUG,
so a developer can reproduce prod log formatting locally when debugging a
shipping issue.
"""
from __future__ import annotations

from typing import Any

# Fields python-json-logger pulls from each LogRecord into the JSON object.
_JSON_FORMAT = "%(asctime)s %(levelname)s %(name)s %(message)s %(process)d %(threadName)s"


def build_logging_config(*, json: bool, level: str = "INFO") -> dict[str, Any]:
    """Return a Django ``LOGGING`` dict.

    :param json: emit structured JSON (prod) vs. plain console (dev).
    :param level: root level for app/django loggers.
    """
    formatter = "json" if json else "console"
    return {
        "version": 1,
        "disable_existing_loggers": False,
        "formatters": {
            "console": {
                "format": "[%(asctime)s] %(levelname)s %(name)s :: %(message)s",
            },
            "json": {
                "()": "pythonjsonlogger.jsonlogger.JsonFormatter",
                "format": _JSON_FORMAT,
                "rename_fields": {"asctime": "timestamp", "levelname": "level", "name": "logger"},
            },
        },
        "handlers": {
            "stdout": {
                "class": "logging.StreamHandler",
                "formatter": formatter,
            },
        },
        "root": {"handlers": ["stdout"], "level": level},
        "loggers": {
            # Quiet Django's own request noise; keep our app logs at `level`.
            "django": {"handlers": ["stdout"], "level": "INFO", "propagate": False},
            "django.db.backends": {"level": "WARNING", "propagate": False},
            "apps": {"handlers": ["stdout"], "level": level, "propagate": False},
            "core": {"handlers": ["stdout"], "level": level, "propagate": False},
        },
    }
