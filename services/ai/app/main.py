"""Bridgelyn AI satellite — FastAPI app.

Exposes a thin, schema-agnostic chat endpoint plus liveness/readiness probes.
The core Django API calls /v1/chat over REST (with a circuit breaker and an
in-process fallback), so an outage here degrades AI features to mock mode
without taking the rest of the platform down.
"""
from __future__ import annotations

import logging

from fastapi import FastAPI
from pydantic import BaseModel, Field

from .config import get_settings
from .llm import LLMError, complete_chat, is_mock_mode

logger = logging.getLogger(__name__)

app = FastAPI(title="Bridgelyn AI Service", version=get_settings().service_version)


class ChatRequest(BaseModel):
    system: str = Field(..., min_length=1)
    user: str = Field(..., min_length=1)
    model: str | None = None
    temperature: float = Field(0.4, ge=0.0, le=2.0)
    max_tokens: int = Field(2048, ge=1, le=8192)


class ChatResponse(BaseModel):
    raw_text: str
    model_used: str
    mocked: bool


@app.get("/healthz")
def healthz() -> dict:
    """Liveness — process is up."""
    s = get_settings()
    return {"status": "ok", "service": s.service_name, "version": s.service_version}


@app.get("/readyz")
def readyz() -> dict:
    """Readiness — report whether a real provider key is configured."""
    return {"status": "ready", "mock_mode": is_mock_mode()}


@app.post("/v1/chat", response_model=ChatResponse)
def chat(req: ChatRequest) -> ChatResponse:
    """Run a single chat completion. 500 on LLM failure so the caller's
    circuit breaker can trip and fall back in-process."""
    try:
        result = complete_chat(
            system=req.system,
            user=req.user,
            model=req.model,
            temperature=req.temperature,
            max_tokens=req.max_tokens,
        )
    except LLMError as exc:
        logger.warning("chat completion failed: %s", exc)
        # 503: transient upstream failure — caller should fall back.
        from fastapi import HTTPException

        raise HTTPException(status_code=503, detail="LLM upstream failure") from exc

    return ChatResponse(
        raw_text=result.raw_text,
        model_used=result.model_used,
        mocked=result.mocked,
    )
