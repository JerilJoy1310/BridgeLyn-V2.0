"""Framework-free LiteLLM wrapper for the AI satellite.

Mirrors the behaviour the core API relied on in-process (model-agnostic via
LiteLLM, mock fallback when no provider key, tenacity retries) but with no
Django dependency so it ships as a standalone service.

The core API keeps an equivalent in-process path purely as a *fallback* for
when this service is unreachable — see backend/core/ai/service.py.
"""
from __future__ import annotations

import logging
import os
from dataclasses import dataclass

import litellm
from tenacity import (
    retry,
    retry_if_exception_type,
    stop_after_attempt,
    wait_exponential,
)

from .config import get_settings

logger = logging.getLogger(__name__)

# Map model prefix -> expected env var holding that provider's key.
PROVIDER_ENV_VARS = {
    "gemini/": "GEMINI_API_KEY",
    "anthropic/": "ANTHROPIC_API_KEY",
    "openai/": "OPENAI_API_KEY",
    "claude-": "ANTHROPIC_API_KEY",
    "gpt-": "OPENAI_API_KEY",
}


class LLMError(Exception):
    """Raised when the LLM call fails after retries."""


@dataclass(frozen=True)
class ChatResult:
    raw_text: str
    model_used: str
    mocked: bool


def _provider_env_var_for(model: str) -> str | None:
    for prefix, var in PROVIDER_ENV_VARS.items():
        if model.startswith(prefix):
            return var
    return None


def is_mock_mode(model: str | None = None) -> bool:
    """No provider key present for the chosen model -> mock."""
    settings = get_settings()
    chosen = model or settings.litellm_default_model
    env_var = _provider_env_var_for(chosen)
    if not env_var:
        return True
    return not os.environ.get(env_var)


def _mock_text(system: str, user: str) -> str:
    """Deterministic placeholder so dev/test work without a provider key."""
    return (
        "[mock] AI service has no provider key configured. "
        "This is a deterministic placeholder response."
    )


@retry(
    reraise=True,
    stop=stop_after_attempt(3),
    wait=wait_exponential(multiplier=0.5, min=0.5, max=4),
    retry=retry_if_exception_type(LLMError),
)
def _call_litellm(model: str, messages: list[dict], **kwargs) -> str:
    try:
        response = litellm.completion(model=model, messages=messages, **kwargs)
    except Exception as exc:  # noqa: BLE001 - litellm raises a variety
        logger.warning("LiteLLM call failed: %s", exc)
        raise LLMError(str(exc)) from exc
    try:
        return response["choices"][0]["message"]["content"] or ""
    except (KeyError, IndexError, TypeError) as exc:
        raise LLMError(f"Unexpected LiteLLM response shape: {response!r}") from exc


def complete_chat(
    *,
    system: str,
    user: str,
    model: str | None = None,
    temperature: float = 0.4,
    max_tokens: int = 2048,
) -> ChatResult:
    """Raw text completion. Returns text + which model + whether it was mocked.

    JSON extraction and Pydantic validation live in the *caller* (core API),
    so this boundary stays a thin, schema-agnostic text transport.
    """
    settings = get_settings()
    chosen_model = model or settings.litellm_default_model

    if is_mock_mode(chosen_model):
        logger.info("AI service mock mode (no provider key for %s)", chosen_model)
        return ChatResult(
            raw_text=_mock_text(system, user),
            model_used=chosen_model,
            mocked=True,
        )

    raw = _call_litellm(
        chosen_model,
        [
            {"role": "system", "content": system},
            {"role": "user", "content": user},
        ],
        temperature=temperature,
        max_tokens=max_tokens,
    )
    return ChatResult(raw_text=raw, model_used=chosen_model, mocked=False)


# Quieten LiteLLM telemetry on import.
litellm.suppress_debug_info = True  # type: ignore[attr-defined]
