"""XP award service (Phase 3.5).

``award_xp`` is idempotent on (user, event_id): redelivery of the same bus event
is a no-op, so handlers can stay simple. Each new grant atomically bumps the
user's denormalised ``XPProfile`` total + recomputes their level.
"""
from __future__ import annotations

from django.db import transaction

from .levels import level_for_xp
from .models import XPAward, XPProfile


@transaction.atomic
def award_xp(*, user_id, points: int, reason: str, event_id: str = "") -> tuple[XPAward, bool]:
    """Grant ``points`` XP to a user once per ``event_id``. Returns (award, created)."""
    if points <= 0:
        raise ValueError("XP points must be positive.")

    if event_id:
        existing = XPAward.objects.filter(user_id=user_id, event_id=event_id).first()
        if existing is not None:
            return existing, False

    award = XPAward.objects.create(
        user_id=user_id, points=points, reason=reason, event_id=event_id
    )
    profile, _ = XPProfile.objects.select_for_update().get_or_create(user_id=user_id)
    profile.total_xp += points
    profile.level = level_for_xp(profile.total_xp)
    profile.save(update_fields=["total_xp", "level", "updated_at"])
    return award, True


def rank_for(user_id) -> int:
    """1-based leaderboard rank for a user (count of strictly-higher totals + 1)."""
    profile = XPProfile.objects.filter(user_id=user_id).first()
    if profile is None:
        return XPProfile.objects.count() + 1
    return XPProfile.objects.filter(total_xp__gt=profile.total_xp).count() + 1
