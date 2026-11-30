"""Parser tests with synthetic PDF and DOCX fixtures generated on the fly."""
from __future__ import annotations

import io

import fitz
import pytest
from docx import Document

from apps.ats.parsers import ResumeParseError, parse_resume


def _make_pdf(text: str) -> bytes:
    doc = fitz.open()
    page = doc.new_page()
    page.insert_text((50, 72), text)
    blob = doc.tobytes()
    doc.close()
    return blob


def _make_docx(paragraphs: list[str]) -> bytes:
    doc = Document()
    for p in paragraphs:
        doc.add_paragraph(p)
    buf = io.BytesIO()
    doc.save(buf)
    return buf.getvalue()


def test_parse_pdf_extracts_text():
    blob = _make_pdf("Hello Bridgelyn, this is a résumé.")
    parsed = parse_resume(filename="resume.pdf", blob=blob)
    assert parsed.source_format == "pdf"
    assert "Bridgelyn" in parsed.text
    assert parsed.word_count > 0
    assert parsed.page_count == 1


def test_parse_docx_extracts_paragraphs():
    blob = _make_docx(["Heading", "Some paragraph about experience.", "Another."])
    parsed = parse_resume(filename="resume.docx", blob=blob)
    assert parsed.source_format == "docx"
    assert "Heading" in parsed.text
    assert "experience" in parsed.text.lower()


def test_unsupported_extension_raises():
    with pytest.raises(ResumeParseError):
        parse_resume(filename="resume.txt", blob=b"hello")


def test_empty_pdf_raises():
    blob = _make_pdf("")
    with pytest.raises(ResumeParseError):
        parse_resume(filename="empty.pdf", blob=blob)
