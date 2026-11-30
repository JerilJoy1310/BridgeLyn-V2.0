"""Deterministic scoring tests — no LLM, no DB."""
from __future__ import annotations

from apps.ats.scoring import score_resume


GOOD_RESUME = """
Jane Doe
Email: jane@example.com  LinkedIn: linkedin.com/in/jane  Phone: +91-99999

Summary
Software Engineer focused on backend systems and developer tooling.

Experience
- Built a Django + Postgres service that scaled to 50k requests per minute, reducing p99 latency by 35%.
- Owned migration from monolith to gRPC microservices, shipped 12 services to production.
- Led adoption of CI testing in the team, increasing coverage from 40% to 92%.

Projects
- Open source: PostgresQL connection pool optimiser. 4k GitHub stars.
- Personal: Real-time analytics dashboard, deployed via Docker on AWS.

Education
- B.Tech, Computer Science, IIT Madras, 2022.

Skills
Python, Go, Django, FastAPI, Postgres, Redis, Kafka, REST, gRPC, Docker, Git,
system design, testing, CI, observability.
"""


WEAK_RESUME = """
Bob
Responsible for working on apps. Helped with some tasks. Involved in projects.
Duties included coding things.
"""


def test_good_resume_scores_high():
    score = score_resume(text=GOOD_RESUME, word_count=len(GOOD_RESUME.split()), target_role="Backend Engineer")
    assert score.ats_compatibility >= 70
    assert score.quality_score >= 60
    assert score.industry_match >= 50
    assert "experience" in score.sections_found
    assert "skills" in score.sections_found


def test_weak_resume_scores_low():
    score = score_resume(text=WEAK_RESUME, word_count=len(WEAK_RESUME.split()), target_role="Software Engineer")
    assert score.quality_score < score_resume(
        text=GOOD_RESUME, word_count=len(GOOD_RESUME.split()), target_role="Software Engineer"
    ).quality_score
    assert score.length_score < 60  # weak resume is too short


def test_industry_match_uses_role_keywords():
    score = score_resume(text=GOOD_RESUME, word_count=len(GOOD_RESUME.split()), target_role="Data Scientist")
    # Backend keywords appear, but DS-specific ones don't — match should be lower.
    backend_score = score_resume(
        text=GOOD_RESUME, word_count=len(GOOD_RESUME.split()), target_role="Backend Engineer"
    )
    assert score.industry_match <= backend_score.industry_match


def test_missing_skills_reported():
    score = score_resume(
        text="Python and SQL only.", word_count=4, target_role="Backend Engineer"
    )
    assert "docker" in score.missing_skills or "redis" in score.missing_skills
