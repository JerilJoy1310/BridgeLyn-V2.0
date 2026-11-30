"""Runtime configuration for the AI satellite service.

Framework-free (no Django). Reads from environment / .env via pydantic-settings
so the service can be deployed and scaled independently of the core API.
"""
from __future__ import annotations

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", extra="ignore")

    # Default model in LiteLLM "provider/model" form.
    litellm_default_model: str = "gemini/gemini-1.5-pro"

    # Provider keys. When the key for the chosen model's provider is absent,
    # the service runs in mock mode (deterministic responses, no spend).
    gemini_api_key: str = ""
    anthropic_api_key: str = ""
    openai_api_key: str = ""

    # Service metadata, surfaced on /healthz.
    service_name: str = "bridgelyn-ai"
    service_version: str = "0.1.0"


@lru_cache
def get_settings() -> Settings:
    return Settings()
