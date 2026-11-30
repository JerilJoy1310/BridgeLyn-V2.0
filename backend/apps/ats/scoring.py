"""
Deterministic ATS scoring engine.

Used standalone (no LLM dependency) so the score is reproducible and cheap.
LLM is layered on top only for the qualitative résumé advice (in jo_ai).

Returns:
- ats_compatibility: 0-100, structural ATS-friendliness
- quality_score: 0-100, composite based on completeness + impact density
- industry_match: 0-100, keyword overlap with target keyword set
- missing_skills: list[str], target skills absent from the résumé
"""
from __future__ import annotations

import re
from dataclasses import asdict, dataclass

# -------- Section signals an ATS friendly resume should include
SECTION_HEADINGS = {
    "experience": ("experience", "work experience", "professional experience"),
    "education": ("education", "academic background"),
    "skills": ("skills", "technical skills", "core competencies"),
    "projects": ("projects", "personal projects", "open source"),
    "summary": ("summary", "objective", "profile"),
    "contact": ("email", "phone", "linkedin"),
}

ACTION_VERBS = {
    "built",
    "shipped",
    "led",
    "owned",
    "designed",
    "implemented",
    "optimised",
    "optimized",
    "scaled",
    "migrated",
    "deployed",
    "architected",
    "drove",
    "reduced",
    "increased",
    "launched",
    "delivered",
    "improved",
    "automated",
}

WEAK_PHRASES = (
    "responsible for",
    "worked on",
    "helped with",
    "involved in",
    "duties included",
)

# Keyword catalogues per role family. Keep small and high-signal.
ROLE_KEYWORDS: dict[str, list[str]] = {
    "software engineer": [
        "python", "java", "go", "typescript", "javascript", "rest",
        "git", "docker", "ci", "testing", "system design", "postgres",
    ],
    "ml engineer": [
        "python", "pytorch", "tensorflow", "numpy", "pandas", "sklearn",
        "ml ops", "mlops", "model", "training", "inference", "feature",
    ],
    "data scientist": [
        "python", "sql", "pandas", "numpy", "statistics", "regression",
        "experiment", "a/b", "visualization", "analytics",
    ],
    "product manager": [
        "roadmap", "stakeholder", "kpi", "metrics", "user research",
        "prd", "prioritisation", "okr", "discovery", "go-to-market",
    ],
    "frontend engineer": [
        "react", "next.js", "typescript", "tailwind", "css",
        "accessibility", "performance", "design system",
    ],
    "backend engineer": [
        "python", "django", "fastapi", "go", "java", "spring",
        "postgres", "redis", "kafka", "rest", "grpc", "system design",
    ],
}

GENERIC_KEYWORDS = [
    "python", "react", "sql", "docker", "git", "rest", "testing", "ci",
]


def _normalise(text: str) -> str:
    return re.sub(r"\s+", " ", text).strip().lower()


def _keywords_for(target_role: str) -> list[str]:
    role = (target_role or "").strip().lower()
    if not role:
        return GENERIC_KEYWORDS
    for key, kws in ROLE_KEYWORDS.items():
        if key in role or role in key:
            return kws
    return GENERIC_KEYWORDS


def _section_score(text: str) -> tuple[int, list[str]]:
    found: list[str] = []
    lowered = text.lower()
    for section, variants in SECTION_HEADINGS.items():
        if any(v in lowered for v in variants):
            found.append(section)
    # Six sections weighted equally → 0-100
    score = int(round(len(found) / len(SECTION_HEADINGS) * 100))
    return score, found


def _impact_score(text: str) -> int:
    tokens = re.findall(r"[a-zA-Z]+", text.lower())
    total = len(tokens) or 1
    verb_hits = sum(1 for t in tokens if t in ACTION_VERBS)
    weak_hits = sum(text.lower().count(p) for p in WEAK_PHRASES)
    quantified = len(re.findall(r"\b\d+(?:\.\d+)?\s*(?:%|k|million|m|x)\b", text.lower()))

    density = (verb_hits + quantified * 2) / max(total / 200, 1)
    raw = min(100, int(density * 35))
    # Penalise weak phrases
    return max(0, raw - weak_hits * 4)


def _length_score(word_count: int) -> int:
    # Target: 350-700 words. Either side penalised.
    if 350 <= word_count <= 700:
        return 100
    if 250 <= word_count < 350:
        return 80
    if 700 < word_count <= 900:
        return 80
    if 150 <= word_count < 250:
        return 60
    if word_count > 900:
        return 55
    return 30


def _industry_match(text: str, keywords: list[str]) -> tuple[int, list[str]]:
    lowered = _normalise(text)
    present = [k for k in keywords if k in lowered]
    missing = [k for k in keywords if k not in lowered]
    if not keywords:
        return 0, []
    match_pct = int(round(len(present) / len(keywords) * 100))
    return match_pct, missing


@dataclass(frozen=True)
class ATSScore:
    ats_compatibility: int
    quality_score: int
    industry_match: int
    length_score: int
    sections_found: list[str]
    missing_skills: list[str]
    target_role: str

    def to_dict(self) -> dict:
        return asdict(self)


def score_resume(*, text: str, word_count: int, target_role: str) -> ATSScore:
    keywords = _keywords_for(target_role)
    sec_score, sections = _section_score(text)
    impact = _impact_score(text)
    length = _length_score(word_count)
    match_pct, missing = _industry_match(text, keywords)

    # ATS compatibility weights structure heavily — that's what ATS parsers care about.
    ats_compat = int(round(sec_score * 0.6 + length * 0.4))
    # Quality is impact + structure.
    quality = int(round(impact * 0.55 + sec_score * 0.25 + length * 0.2))

    return ATSScore(
        ats_compatibility=ats_compat,
        quality_score=quality,
        industry_match=match_pct,
        length_score=length,
        sections_found=sections,
        missing_skills=missing,
        target_role=target_role,
    )
