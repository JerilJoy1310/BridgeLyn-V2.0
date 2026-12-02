"""Small builders that keep the path files readable."""
from __future__ import annotations

FREE = "Free to read"
WIKI = ("Wikipedia", "CC BY-SA 4.0")
MDN = ("MDN Web Docs", "CC BY-SA 2.5")
WEBDEV = ("web.dev", "CC BY 4.0")
OPENSTAX = ("OpenStax", "CC BY 4.0")
POSTGRES = ("PostgreSQL docs", "PostgreSQL Licence")
GITHUB = ("GitHub Docs", "CC BY 4.0")
SKLEARN = ("scikit-learn", "BSD-3-Clause")
REACT = ("react.dev", "CC BY 4.0")
PRO_GIT = ("Pro Git (Chacon & Straub)", "CC BY-NC-SA 3.0")
CARPENTRIES = ("The Carpentries", "CC BY 4.0")
PYDOCS = ("Python docs", "PSF License")
OWASP = ("OWASP", "CC BY-SA 4.0")
HF = ("Hugging Face", "Apache 2.0")
NIST = ("NIST", "Public domain")
SRE = ("Google SRE book", "CC BY-NC-ND 4.0")
SDP = ("System Design Primer", "CC BY 4.0")
ERICKSON = ("Jeff Erickson, Algorithms", "CC BY 4.0")
OCW = ("MIT OpenCourseWare", "CC BY-NC-SA 4.0")
CPALGO = ("CP-Algorithms", "CC BY-SA 4.0")
PEG = ("Prompt Engineering Guide", "MIT")


def res(title: str, url: str, source: tuple[str, str], kind: str = "article", minutes: int = 15) -> dict:
    provider, licence = source
    return {
        "title": title,
        "url": url,
        "provider": provider,
        "licence": licence,
        "kind": kind,
        "minutes": minutes,
    }


def on_bridgelyn(title: str, path: str) -> dict:
    """A practice step inside Bridgelyn itself."""
    return {
        "title": title,
        "url": path,
        "provider": "Bridgelyn",
        "licence": "",
        "kind": "bridgelyn",
        "minutes": 10,
    }


def q(level: str, prompt: str, options: list[str], answer: int, why: str) -> dict:
    assert level in {"recall", "understand", "apply"}, level
    assert 0 <= answer < len(options), prompt
    return {
        "level": level,
        "prompt": prompt,
        "options": options,
        "answer": answer,
        "explanation": why,
    }


def concept(
    slug: str,
    title: str,
    *,
    minutes: int,
    skills: list[str],
    summary: str,
    points: list[str],
    resources: list[dict],
    questions: list[dict],
) -> dict:
    assert [x["level"] for x in questions] == ["recall", "understand", "apply"], slug
    return {
        "slug": slug,
        "title": title,
        "minutes": minutes,
        "skills": skills,
        "summary": summary,
        "key_points": points,
        "resources": resources,
        "questions": questions,
    }


def challenge(
    slug: str, title: str, *, minutes: int, skills: list[str], brief: str, checklist: list[str]
) -> dict:
    return {
        "slug": slug,
        "title": title,
        "minutes": minutes,
        "skills": skills,
        "brief": brief,
        "checklist": checklist,
    }
