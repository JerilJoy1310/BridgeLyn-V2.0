"""Shared AI service layer for Jo, ATS, and downstream features."""
from .service import (
    LLMError,
    LLMResponse,
    LLMSchemaError,
    complete_structured,
    complete_text,
    is_mock_mode,
)

__all__ = (
    "LLMError",
    "LLMResponse",
    "LLMSchemaError",
    "complete_structured",
    "complete_text",
    "is_mock_mode",
)
