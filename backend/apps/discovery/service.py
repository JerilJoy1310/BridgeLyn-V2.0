"""Discovery services: talent search + profile-view recording (Phase 5)."""
from __future__ import annotations

from django.contrib.postgres.search import SearchQuery, SearchRank, SearchVector
from django.db import IntegrityError, transaction

from apps.events import publisher, types
from apps.students.models import StudentProfile
from apps.verification.models import VerificationRequest, VerificationStatus

from .models import ProfileView

# Fields that contribute to the free-text rank.
_SEARCH_VECTOR = SearchVector("user__full_name", weight="A") + SearchVector(
    "institution", weight="B"
)


def search_candidates(
    *, q: str = "", skills: list[str] | None = None, domain: str = "", verified: bool = False
):
    """Rank student profiles by a free-text query + structured filters."""
    qs = StudentProfile.objects.select_related("user")

    for skill in skills or []:
        qs = qs.filter(skills__contains=[skill])
    if domain:
        qs = qs.filter(target_domains__contains=[domain])
    if verified:
        verified_ids = VerificationRequest.objects.filter(
            status=VerificationStatus.APPROVED
        ).values_list("user_id", flat=True)
        qs = qs.filter(user_id__in=verified_ids)

    if q:
        query = SearchQuery(q, search_type="websearch")
        qs = (
            qs.annotate(rank=SearchRank(_SEARCH_VECTOR, query))
            .filter(rank__gt=0)
            .order_by("-rank", "-reputation_score")
        )
    else:
        qs = qs.order_by("-reputation_score", "-xp")
    return qs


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
