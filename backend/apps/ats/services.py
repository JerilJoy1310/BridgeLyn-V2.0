"""Use-case orchestrators for ATS."""
from __future__ import annotations

from .models import ResumeAnalysis
from .parsers import ParsedResume, parse_resume
from .scoring import ATSScore, score_resume

# Cap stored text to avoid runaway DB rows; LLM gets a truncated slice anyway.
_MAX_TEXT_BYTES = 60_000


def analyse_resume(
    *,
    student,
    filename: str,
    blob: bytes,
    target_role: str = "",
) -> ResumeAnalysis:
    parsed: ParsedResume = parse_resume(filename=filename, blob=blob)
    score: ATSScore = score_resume(
        text=parsed.text,
        word_count=parsed.word_count,
        target_role=target_role,
    )
    return ResumeAnalysis.objects.create(
        student=student,
        filename=filename,
        source_format=parsed.source_format,
        target_role=target_role,
        ats_compatibility=score.ats_compatibility,
        quality_score=score.quality_score,
        industry_match=score.industry_match,
        length_score=score.length_score,
        sections_found=score.sections_found,
        missing_skills=score.missing_skills,
        extracted_text=parsed.text[:_MAX_TEXT_BYTES],
        word_count=parsed.word_count,
    )
