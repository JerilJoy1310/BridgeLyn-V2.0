"""Tests for the LiteLLM wrapper — mock mode and schema validation."""
from __future__ import annotations

from pydantic import BaseModel

from core.ai import complete_structured, complete_text, is_mock_mode


class _DemoPayload(BaseModel):
    greeting: str
    items: list[str]


def _mock_factory() -> _DemoPayload:
    return _DemoPayload(greeting="hello", items=["a", "b"])


def test_mock_mode_active_without_provider_key():
    # The dev env has no real GEMINI_API_KEY set.
    assert is_mock_mode() is True


def test_complete_structured_returns_mock_when_mocked():
    instance, response = complete_structured(
        schema=_DemoPayload,
        system="be helpful",
        user="say hi",
        mock_factory=_mock_factory,
    )
    assert response.mocked is True
    assert instance.greeting == "hello"
    assert instance.items == ["a", "b"]


def test_complete_text_returns_mock_response():
    response = complete_text(
        system="be helpful",
        user="say hi",
        mock_response="hello there",
    )
    assert response.mocked is True
    assert response.raw_text == "hello there"
