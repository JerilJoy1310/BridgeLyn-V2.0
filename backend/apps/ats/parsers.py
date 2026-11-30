"""
Résumé file parsing — PDF and DOCX → plain text.

Designed to be tolerant: the file may be malformed, scanned, or in an
unsupported format. We fall back to whatever text we can extract.
"""
from __future__ import annotations

import io
import logging
from dataclasses import dataclass

import fitz  # PyMuPDF
from docx import Document

logger = logging.getLogger(__name__)


class ResumeParseError(Exception):
    """Raised when no text can be extracted at all."""


@dataclass(frozen=True)
class ParsedResume:
    text: str
    page_count: int
    word_count: int
    source_format: str


def _parse_pdf(blob: bytes) -> ParsedResume:
    chunks: list[str] = []
    with fitz.open(stream=blob, filetype="pdf") as doc:
        page_count = doc.page_count
        for page in doc:
            chunks.append(page.get_text("text"))
    text = "\n".join(chunks).strip()
    return ParsedResume(
        text=text,
        page_count=page_count,
        word_count=len(text.split()),
        source_format="pdf",
    )


def _parse_docx(blob: bytes) -> ParsedResume:
    doc = Document(io.BytesIO(blob))
    chunks = [p.text for p in doc.paragraphs if p.text.strip()]
    for table in doc.tables:
        for row in table.rows:
            for cell in row.cells:
                if cell.text.strip():
                    chunks.append(cell.text)
    text = "\n".join(chunks).strip()
    return ParsedResume(
        text=text,
        page_count=max(1, len(chunks) // 35),
        word_count=len(text.split()),
        source_format="docx",
    )


def parse_resume(*, filename: str, blob: bytes) -> ParsedResume:
    lower = filename.lower()
    try:
        if lower.endswith(".pdf"):
            parsed = _parse_pdf(blob)
        elif lower.endswith((".docx", ".doc")):
            parsed = _parse_docx(blob)
        else:
            raise ResumeParseError(
                "Unsupported file type. Use a PDF or DOCX résumé."
            )
    except ResumeParseError:
        raise
    except Exception as exc:  # noqa: BLE001 — surface a clean error to the user
        logger.exception("Resume parse failed for %s", filename)
        raise ResumeParseError(
            "We could not read this résumé. Please re-export as PDF or DOCX."
        ) from exc

    if not parsed.text.strip():
        raise ResumeParseError(
            "We extracted no text from this résumé. If it's a scanned image, "
            "please upload a text-based PDF instead."
        )
    return parsed
