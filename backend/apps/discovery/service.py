"""Discovery services: talent search + profile-view recording (Phase 5).

Searching by skill ranks students by the strongest proof they have for each
skill (ADR-032): verified, a mentor-approved project, a course certificate, a
passed lesson check, a published project, and last, a skill they only listed.
"""
from __future__ import annotations

import operator
from functools import reduce

from django.contrib.postgres.search import SearchQuery, SearchRank, SearchVector
from django.db import IntegrityError, transaction
from django.db.models import Case, F, IntegerField, Value, When

from apps.events import publisher, types
from apps.learning import service as learning
from apps.students.models import StudentProfile
from apps.verification.models import VerificationRequest, VerificationStatus

from .models import ProfileView

MAX_SKILLS = 5

# Fields that contribute to the free-text rank.
_SEARCH_VECTOR = SearchVector("user__full_name", weight="A") + SearchVector(
    "institution", weight="B"
)


def clean_skills(skills: list[str] | None) -> list[str]:
    """Up to five distinct skills; "Python, SQL" in one field counts as two."""
    seen: set[str] = set()
    cleaned: list[str] = []
    for raw in skills or []:
        for part in str(raw).split(","):
            skill = part.strip()[:60]
            key = learning.normalise_skill(skill)
            if key and key not in seen:
                seen.add(key)
                cleaned.append(skill)
    return cleaned[:MAX_SKILLS]


def proof_level(skill: str) -> Case:
    """SQL: the strongest proof a profile's owner has for ``skill`` (0 = none)."""
    holders = learning.proof_user_ids(skill)
    levels = learning.PROOF_LEVELS
    return Case(
        *[
            When(user_id__in=holders[level], then=Value(levels[level]))
            for level in ("verified", "project", "certificate", "check", "showcase")
        ],
        When(learning.json_list_has_skill("skills", skill), then=Value(levels["listed"])),
        default=Value(0),
        output_field=IntegerField(),
    )


def search_candidates(
    *,
    q: str = "",
    skills: list[str] | None = None,
    domain: str = "",
    verified: bool = False,
    proven: bool = False,
):
    """Rank student profiles by a free-text query + structured filters.

    Each skill must be shown (``proven``: shown beyond listing it, at least a
    passed lesson check); stronger proof ranks first.
    """
    qs = StudentProfile.objects.select_related("user")

    proof_fields = []
    for i, skill in enumerate(clean_skills(skills)):
        name = f"proof_{i}"
        floor = learning.PROVEN_LEVEL if proven else learning.PROOF_LEVELS["listed"]
        qs = qs.annotate(**{name: proof_level(skill)}).filter(**{f"{name}__gte": floor})
        proof_fields.append(name)
    if domain:
        qs = qs.filter(target_domains__contains=[domain])
    if verified:
        verified_ids = VerificationRequest.objects.filter(
            status=VerificationStatus.APPROVED
        ).values_list("user_id", flat=True)
        qs = qs.filter(user_id__in=verified_ids)

    order = []
    if proof_fields:
        qs = qs.annotate(proof_score=reduce(operator.add, [F(name) for name in proof_fields]))
        order.append("-proof_score")
    if q:
        query = SearchQuery(q, search_type="websearch")
        qs = qs.annotate(rank=SearchRank(_SEARCH_VECTOR, query)).filter(rank__gt=0)
        order += ["-rank", "-reputation_score"]
    else:
        order += ["-reputation_score", "-xp"]
    return qs.order_by(*order, "user_id")


def badges_for(user_ids) -> dict:
    """Approved verification kinds per user, for a page of results."""
    badges: dict = {uid: [] for uid in user_ids}
    rows = (
        VerificationRequest.objects.filter(
            user_id__in=list(badges), status=VerificationStatus.APPROVED
        )
        .values_list("user_id", "kind")
        .distinct()
    )
    for uid, kind in rows:
        if kind not in badges[uid]:
            badges[uid].append(kind)
    return badges


def approved_badges(user_id) -> list[str]:
    """Distinct approved verification kinds for a user (profile badges)."""
    return list(
        VerificationRequest.objects.filter(
            user_id=user_id, status=VerificationStatus.APPROVED
        )
        .values_list("kind", flat=True)
        .distinct()
    )


def record_view(*, viewer, viewed_user) -> None:
    """Record a profile view (once/viewer/day) and emit ``profile.viewed``."""
    if viewer.id == viewed_user.id:
        return
    try:
        with transaction.atomic():
            _, created = ProfileView.objects.get_or_create(
                viewer=viewer, viewed_user=viewed_user
            )
            if created:
                publisher.publish_event(
                    event_type=types.PROFILE_VIEWED,
                    aggregate_type="user",
                    aggregate_id=str(viewed_user.id),
                    payload={
                        "viewed_user_id": str(viewed_user.id),
                        "viewer_id": str(viewer.id),
                        "viewer_role": viewer.role,
                    },
                )
    except IntegrityError:
        # Raced with another view the same day — already recorded, ignore.
        pass
