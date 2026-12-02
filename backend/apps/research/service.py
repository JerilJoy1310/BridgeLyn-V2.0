"""Research hub services (ADR-029).

Paper search goes to OpenAlex, the open (CC0) catalogue of scholarly works.
Results are cached for six hours; if OpenAlex is slow or down the search says
so instead of failing the page.
"""
from __future__ import annotations

import hashlib
import json
import logging
import re

import requests
from django.conf import settings
from django.core.cache import cache

logger = logging.getLogger(__name__)

OPENALEX_WORKS = "https://api.openalex.org/works"
CACHE_SECONDS = 6 * 60 * 60
SELECT = ",".join(
    [
        "id",
        "display_name",
        "publication_year",
        "authorships",
        "primary_location",
        "open_access",
        "cited_by_count",
        "doi",
        "abstract_inverted_index",
        "primary_topic",
    ]
)
ORCID_RE = re.compile(r"^\d{4}-\d{4}-\d{4}-\d{3}[\dX]$")


class ResearchUnavailable(Exception):
    """OpenAlex could not be reached or returned an error."""


def orcid_is_valid(orcid: str) -> bool:
    """Format plus the ISO 7064 11,2 check digit ORCID uses."""
    if not ORCID_RE.match(orcid):
        return False
    digits = orcid.replace("-", "")
    total = 0
    for ch in digits[:-1]:
        total = (total + int(ch)) * 2
    check = (12 - total % 11) % 11
    expected = "X" if check == 10 else str(check)
    return digits[-1] == expected


def _abstract(inverted: dict | None, words: int = 70) -> str:
    if not inverted:
        return ""
    positions = sorted((pos, word) for word, places in inverted.items() for pos in places)
    text = " ".join(word for _, word in positions[:words])
    return text + ("…" if len(positions) > words else "")


def _work(raw: dict) -> dict:
    location = raw.get("primary_location") or {}
    source = location.get("source") or {}
    access = raw.get("open_access") or {}
    authors = [
        (a.get("author") or {}).get("display_name", "")
        for a in raw.get("authorships") or []
    ]
    authors = [a for a in authors if a]
    topic = (raw.get("primary_topic") or {}).get("display_name", "")
    work_id = (raw.get("id") or "").rsplit("/", 1)[-1]
    return {
        "work_id": work_id,
        "title": raw.get("display_name") or "Untitled",
        "authors": authors[:5],
        "more_authors": max(0, len(authors) - 5),
        "year": raw.get("publication_year"),
        "venue": source.get("display_name") or "",
        "url": access.get("oa_url") or location.get("landing_page_url") or raw.get("doi") or "",
        "doi": raw.get("doi") or "",
        "is_oa": bool(access.get("is_oa")),
        "cited_by": raw.get("cited_by_count") or 0,
        "topic": topic,
        "abstract": _abstract(raw.get("abstract_inverted_index")),
    }


def search_works(query: str, *, open_access: bool = False, from_year: int | None = None, page: int = 1) -> dict:
    filters = []
    if open_access:
        filters.append("is_oa:true")
    if from_year:
        filters.append(f"from_publication_date:{from_year}-01-01")
    params = {
        "search": query,
        "per-page": 10,
        "page": page,
        "select": SELECT,
        "mailto": settings.OPENALEX_MAILTO,
    }
    if filters:
        params["filter"] = ",".join(filters)

    key = "research:works:" + hashlib.sha256(json.dumps(params, sort_keys=True).encode()).hexdigest()
    cached = cache.get(key)
    if cached is not None:
        return cached

    try:
        response = requests.get(OPENALEX_WORKS, params=params, timeout=settings.OPENALEX_TIMEOUT)
        response.raise_for_status()
        payload = response.json()
    except (requests.RequestException, ValueError) as exc:
        logger.warning("OpenAlex search failed: %s", exc)
        raise ResearchUnavailable("Paper search is unavailable right now. Try again in a minute.") from exc

    result = {
        "count": (payload.get("meta") or {}).get("count", 0),
        "page": page,
        "results": [_work(raw) for raw in payload.get("results") or []],
    }
    cache.set(key, result, CACHE_SECONDS)
    return result


def explain_paper(user, *, title: str, abstract: str) -> dict:
    """A plain-language summary in the reader's language."""
    from apps.accounts.languages import language_name
    from core.ai import complete_text

    language = language_name(getattr(user, "language", "en"))
    first = re.split(r"(?<=[.!?])\s+", abstract.strip())
    fallback = " ".join(first[:2]) if abstract.strip() else (
        "There's no abstract for this paper. Open it and read the introduction and conclusion first."
    )
    response = complete_text(
        system=(
            "You are Jo, Bridgelyn's research companion for students. Explain the paper "
            "in plain words from its title and abstract only: what question it asks, "
            "what it did, what it found, and one reason to read it. Say if the abstract "
            f"isn't enough. Under 120 words. Write in {language}."
        ),
        user=f"Title: {title[:300]}\n\nAbstract: {abstract[:3000] or '(none)'}",
        mock_response=fallback,
        max_tokens=400,
    )
    return {"summary": response.raw_text, "mocked": response.mocked}
