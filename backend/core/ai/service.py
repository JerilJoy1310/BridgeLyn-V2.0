"""
Model-agnostic LLM service via LiteLLM.

The wrapper:
- Chooses the model from settings (LITELLM_DEFAULT_MODEL) unless overridden
- Falls back to deterministic mock responses when no provider key is set,
  so dev + tests work without paying for tokens
- Validates structured JSON responses against a Pydantic schema
- Retries transient failures via tenacity
- Logs request + response + (token cost, when available)
"""
from __future__ import annotations

import json
import logging
import os
import re
from dataclasses import dataclass
from typing import Any, Callable, TypeVar

import litellm
from django.conf import settings
from pydantic import BaseModel, ValidationError
from tenacity import (
    retry,
    retry_if_exception_type,
    stop_after_attempt,
    wait_exponential,
)

from .client import RemoteAIError, is_remote_configured, remote_chat

logger = logging.getLogger(__name__)

T = TypeVar("T", bound=BaseModel)

# Map model prefix → expected env var
PROVIDER_ENV_VARS = {
    "gemini/": "GEMINI_API_KEY",
    "anthropic/": "ANTHROPIC_API_KEY",
    "openai/": "OPENAI_API_KEY",
    "claude-": "ANTHROPIC_API_KEY",
    "gpt-": "OPENAI_API_KEY",
}


class LLMError(Exception):
    """Raised when the LLM call fails after retries."""


class LLMSchemaError(LLMError):
    """Raised when the LLM response cannot be coerced to the requested schema."""


@dataclass(frozen=True)
class LLMResponse:
    """Generic envelope around a structured LLM completion."""

    raw_text: str
    model_used: str
    mocked: bool


def _provider_env_var_for(model: str) -> str | None:
    for prefix, var in PROVIDER_ENV_VARS.items():
        if model.startswith(prefix):
            return var
    return None


def _is_mockable() -> bool:
    """No provider key present → fall back to mock responses."""
    model = settings.LITELLM_DEFAULT_MODEL
    env_var = _provider_env_var_for(model)
    if not env_var:
        return True
    return not os.environ.get(env_var)


def _extract_json_block(text: str) -> str:
    """LLMs love wrapping JSON in ```json ... ``` fences. Strip them."""
    fenced = re.search(r"```(?:json)?\s*(\{.*?\}|\[.*?\])\s*```", text, re.DOTALL)
    if fenced:
        return fenced.group(1)
    # Fallback: first { ... } or [ ... ] block
    match = re.search(r"(\{.*\}|\[.*\])", text, re.DOTALL)
    return match.group(1) if match else text


@retry(
    reraise=True,
    stop=stop_after_attempt(3),
    wait=wait_exponential(multiplier=0.5, min=0.5, max=4),
    retry=retry_if_exception_type(LLMError),
)
def _call_litellm(model: str, messages: list[dict], **kwargs) -> str:
    """Single LLM invocation with retry. Returns raw assistant text."""
    try:
        response = litellm.completion(model=model, messages=messages, **kwargs)
    except Exception as exc:  # noqa: BLE001 — litellm raises a variety
        logger.warning("LiteLLM call failed: %s", exc)
        raise LLMError(str(exc)) from exc
    try:
        return response["choices"][0]["message"]["content"] or ""
    except (KeyError, IndexError, TypeError) as exc:
        raise LLMError(f"Unexpected LiteLLM response shape: {response!r}") from exc


def _try_real_chat(
    *,
    model: str,
    system: str,
    user: str,
    temperature: float,
    max_tokens: int,
) -> tuple[str | None, str, bool]:
    """Produce raw assistant text from a real LLM, preferring the satellite.

    Returns ``(raw_text, model_used, mocked)``. When no real LLM is available
    anywhere — remote unconfigured/failed AND no local provider key — returns
    ``(None, model, True)`` so callers can substitute a deterministic mock.
    """
    # 1. Remote satellite (preferred) — circuit-broken, with in-process fallback.
    if is_remote_configured():
        try:
            return remote_chat(
                system=system,
                user=user,
                model=model,
                temperature=temperature,
                max_tokens=max_tokens,
            )
        except RemoteAIError:
            logger.info("Falling back to in-process LLM path")

    # 2. In-process fallback.
    if _is_mockable():
        return None, model, True

    raw = _call_litellm(
        model,
        [
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
        temperature=temperature,
        max_tokens=max_tokens,
    )
    return raw, model, False


def complete_structured(
    *,
    schema: type[T],
    system: str,
    user: str,
    mock_factory: Callable[[], T],
    model: str | None = None,
    temperature: float = 0.4,
    max_tokens: int = 2048,
) -> tuple[T, LLMResponse]:
    """
    Run an LLM call and return a validated instance of `schema`.

    `mock_factory` produces a deterministic instance used when no provider key
    is configured (dev/test) so callers always have a usable response.
    """
    chosen_model = model or settings.LITELLM_DEFAULT_MODEL

    raw, model_used, mocked = _try_real_chat(
        model=chosen_model,
        system=system,
        user=user,
        temperature=temperature,
        max_tokens=max_tokens,
    )

    if mocked or raw is None:
        logger.info("LLM call mocked for %s", model_used)
        data = mock_factory()
        return data, LLMResponse(
            raw_text=data.model_dump_json(),
            model_used=model_used,
            mocked=True,
        )

    json_block = _extract_json_block(raw)
    try:
        parsed = json.loads(json_block)
    except json.JSONDecodeError as exc:
        raise LLMSchemaError(
            f"LLM did not return JSON. raw={raw[:300]!r}"
        ) from exc

    try:
        instance = schema.model_validate(parsed)
    except ValidationError as exc:
        raise LLMSchemaError(
            f"LLM JSON did not match {schema.__name__}: {exc}"
        ) from exc

    return instance, LLMResponse(
        raw_text=raw,
        model_used=model_used,
        mocked=False,
    )


def complete_text(
    *,
    system: str,
    user: str,
    mock_response: str,
    model: str | None = None,
    temperature: float = 0.4,
    max_tokens: int = 1024,
) -> LLMResponse:
    """Free-form text completion (no JSON expected)."""
    chosen_model = model or settings.LITELLM_DEFAULT_MODEL

    raw, model_used, mocked = _try_real_chat(
        model=chosen_model,
        system=system,
        user=user,
        temperature=temperature,
        max_tokens=max_tokens,
    )

    if mocked or raw is None:
        return LLMResponse(raw_text=mock_response, model_used=model_used, mocked=True)

    return LLMResponse(raw_text=raw, model_used=model_used, mocked=False)


# Re-export commonly used items
__all__ = (
    "LLMError",
    "LLMSchemaError",
    "LLMResponse",
    "complete_structured",
    "complete_text",
)


# Hint for callers that may want to inspect the mock-mode state in their views.
# When a remote AI satellite is configured we assume it may serve real
# responses; the authoritative `mocked` flag still rides on each LLMResponse.
def is_mock_mode() -> bool:
    if is_remote_configured():
        return False
    return _is_mockable()


# Suppress noisy LiteLLM telemetry on import
_silence_litellm_telemetry: dict[str, Any] = {
    "suppress_debug_info": True,
}
litellm.suppress_debug_info = True  # type: ignore[attr-defined]
