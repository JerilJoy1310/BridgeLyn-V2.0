"""Runtime configuration for the realtime gateway (ASGI satellite, ADR-014/021).

Framework-free settings via pydantic-settings so the gateway deploys + scales
independently of the core (it scales on connections, not requests).
"""
from __future__ import annotations

from functools import lru_cache

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_prefix="REALTIME_", extra="ignore")

    # Redis Streams event bus (same DB the core relays onto — ADR-015).
    event_bus_url: str = "redis://localhost:6379/3"
    event_bus_stream: str = "bridgelyn:events"
    consumer_group: str = "realtime"
    consumer_name: str = "realtime-1"

    # Shared JWT secret + claim so ws clients authenticate with the core's access
    # token (SimpleJWT HS256). Must match the core's SECRET_KEY in deployment.
    jwt_secret: str = "dev-insecure-secret"
    jwt_algorithm: str = "HS256"
    jwt_user_id_claim: str = "user_id"

    # Skip launching the bus consumer (used in tests).
    disable_bus: bool = False

    service_name: str = "bridgelyn-realtime"
    service_version: str = "0.1.0"


@lru_cache
def get_settings() -> Settings:
    return Settings()
