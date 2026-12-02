"""Load the open-licence library (``content/``) into the database.

Idempotent: paths and concepts are matched by slug, modules and questions by
their position, so re-running after an edit updates rows in place and keeps
every learner's progress. Paths removed from the code are unpublished, never
deleted.
"""
from __future__ import annotations

import logging

from django.db import connection, transaction

logger = logging.getLogger(__name__)


def _placed(options: list[str], answer: int, key: str) -> tuple[list[str], int]:
    """Move the right answer to a stable, evenly spread position.

    Authors tend to write the right answer second, and a learner shouldn't be
    able to pass a check by always picking the same option. The position comes
    from a hash of the question's key, so it never changes between reloads (and
    cached translations, keyed on the lesson text, stay valid).
    """
    import hashlib

    target = int(hashlib.sha256(key.encode()).hexdigest(), 16) % len(options)
    rest = [option for i, option in enumerate(options) if i != answer]
    return [*rest[:target], options[answer], *rest[target:]], target


def _unique(items):
    seen: dict[str, str] = {}
    for item in items:
        key = item.strip().lower()
        if key and key not in seen:
            seen[key] = item.strip()
    return list(seen.values())


@transaction.atomic
def load_library(paths: list[dict] | None = None) -> dict[str, int]:
    from .content import PATHS
    from .content.careers import CAREERS, careers_for
    from .models import Challenge, Concept, LearningPath, PathModule, QuizQuestion

    paths = PATHS if paths is None else paths
    counts = {"paths": 0, "modules": 0, "concepts": 0, "questions": 0, "challenges": 0}

    for order, spec in enumerate(paths):
        skills = _unique(
            skill
            for module in spec["modules"]
            for item in [*module["concepts"], *([module["challenge"]] if module.get("challenge") else [])]
            for skill in item["skills"]
        )
        path, _ = LearningPath.objects.update_or_create(
            slug=spec["slug"],
            defaults={
                "title": spec["title"],
                "summary": spec["summary"],
                "track": spec["track"],
                "role_keywords": [k.lower() for k in spec.get("role_keywords", [])],
                "level": spec.get("level", "beginner"),
                "audience": spec.get("audience", "student"),
                "careers": careers_for(spec["slug"]),
                "labs": CAREERS.get(spec["slug"], {}).get("labs", []),
                "art": CAREERS.get(spec["slug"], {}).get("art", ""),
                "skills": skills,
                "hours": spec.get("hours", 10),
                "order": order,
                "is_published": True,
            },
        )
        counts["paths"] += 1

        for m_order, mspec in enumerate(spec["modules"], start=1):
            module, _ = PathModule.objects.update_or_create(
                path=path,
                order=m_order,
                defaults={"title": mspec["title"], "summary": mspec.get("summary", "")},
            )
            counts["modules"] += 1
            for c_order, cspec in enumerate(mspec["concepts"], start=1):
                concept, _ = Concept.objects.update_or_create(
                    slug=cspec["slug"],
                    defaults={
                        "module": module,
                        "order": c_order,
                        "title": cspec["title"],
                        "summary": cspec["summary"],
                        "key_points": cspec["key_points"],
                        "resources": cspec["resources"],
                        "skills": cspec["skills"],
                        "minutes": cspec["minutes"],
                    },
                )
                counts["concepts"] += 1
                for q_order, qspec in enumerate(cspec["questions"], start=1):
                    options, answer = _placed(
                        qspec["options"], qspec["answer"], f"{cspec['slug']}:{q_order}"
                    )
                    QuizQuestion.objects.update_or_create(
                        concept=concept,
                        order=q_order,
                        defaults={
                            "level": qspec["level"],
                            "prompt": qspec["prompt"],
                            "options": options,
                            "answer": answer,
                            "explanation": qspec["explanation"],
                        },
                    )
                    counts["questions"] += 1
                QuizQuestion.objects.filter(
                    concept=concept, order__gt=len(cspec["questions"])
                ).delete()

            cspec = mspec.get("challenge")
            if cspec:
                Challenge.objects.update_or_create(
                    slug=cspec["slug"],
                    defaults={
                        "module": module,
                        "title": cspec["title"],
                        "brief": cspec["brief"],
                        "checklist": cspec["checklist"],
                        "skills": cspec["skills"],
                        "minutes": cspec["minutes"],
                    },
                )
                counts["challenges"] += 1

    LearningPath.objects.exclude(slug__in=[p["slug"] for p in paths]).update(
        is_published=False
    )
    return counts


def load_after_migrate(sender, using="default", verbosity=1, **kwargs) -> None:
    """post_migrate hook: refresh the library once its tables exist."""
    from .models import LearningPath

    if LearningPath._meta.db_table not in connection.introspection.table_names():
        return  # migrating backwards, or the app isn't migrated yet
    counts = load_library()
    if verbosity:
        logger.info("Learning library loaded: %s", counts)
