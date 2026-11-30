"""HTTP client + circuit breaker for the AI satellite service.

When ``AI_SERVICE_URL`` is configured the core API delegates raw chat
completions to the satellite. A lightweight circuit breaker prevents hammering
a failing service: after N consecutive failures the breaker opens and calls
short-circuit (raising ``RemoteAIError``) until a cooldown elapses, at which
point a single trial call is allowed (half-open). On any failure the caller in
``service.py`` falls back to the in-process LiteLLM path, so AI features
degrade to mock/local instead of erroring.
"""
from __future__ import annotations

import logging
import time

import httpx
from django.conf import settings

logger = logging.getLogger(__name__)


class RemoteAIError(Exception):
    """Raised when the AI satellite call fails or the breaker is open."""


class CircuitBreaker:
    """Minimal 3-state breaker: closed -> open -> half-open -> closed."""

    def __init__(self, *, failure_threshold: int, reset_seconds: float) -> None:
        self._failure_threshold = max(1, failure_threshold)
        self._reset_seconds = max(1.0, reset_seconds)
        self._failures = 0
        self._opened_at: float | None = None

    def allows(self) -> bool:
        """True if a call may proceed (closed, or half-open trial)."""
        if self._opened_at is None:
            return True
        if (time.monotonic() - self._opened_at) >= self._reset_seconds:
            # Cooldown elapsed -> allow a single trial (half-open).
            return True
        return False

    def record_success(self) -> None:
        self._failures = 0
        self._opened_at = None

    def record_failure(self) -> None:
        self._failures += 1
        if self._failures >= self._failure_threshold:
            self._opened_at = time.monotonic()

    @property
    def is_open(self) -> bool:
        return self._opened_at is not None and not self.allows()


def _service_url() -> str:
    return (getattr(settings, "AI_SERVICE_URL", "") or "").rstrip("/")


def is_remote_configured() -> bool:
    return bool(_service_url())


# Module-level breaker, configured from settings (with sane defaults).
_breaker = CircuitBreaker(
    failure_threshold=getattr(settings, "AI_SERVICE_FAILURE_THRESHOLD", 3),
    reset_seconds=getattr(settings, "AI_SERVICE_RESET_SECONDS", 30.0),
)


def remote_chat(
    *,
    system: str,
    user: str,
    model: str | None,
    temperature: float,
    max_tokens: int,
) -> tuple[str, str, bool]:
    """Call the satellite's POST /v1/chat. Returns (raw_text, model_used, mocked).

    Raises ``RemoteAIError`` if the breaker is open or the call fails. The
    caller is expected to catch it and fall back in-process.
    """
    if not is_remote_configured():
        raise RemoteAIError("AI_SERVICE_URL not configured")

    if not _breaker.allows():
        raise RemoteAIError("AI service circuit breaker is open")

    timeout = getattr(settings, "AI_SERVICE_TIMEOUT", 15.0)
    payload = {
        "system": system,
        "user": user,
        "model": model,
        "temperature": temperature,
        "max_tokens": max_tokens,
    }
    try:
        resp = httpx.post(f"{_service_url()}/v1/chat", json=payload, timeout=timeout)
        resp.raise_for_status()
        data = resp.json()
        result = (str(data["raw_text"]), str(data["model_used"]), bool(data["mocked"]))
    except (httpx.HTTPError, KeyError, ValueError) as exc:
        _breaker.record_failure()
        logger.warning("AI service call failed (%s); will fall back in-process", exc)
        raise RemoteAIError(str(exc)) from exc

    _breaker.record_success()
    return result
