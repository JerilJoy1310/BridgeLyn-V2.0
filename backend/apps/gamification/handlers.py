"""Bus event handlers that award XP (Phase 3.5).

Registered on the core consumer via the ``@handler`` decorator; ``apps.events.handlers``
imports this module so ``run_event_consumer`` picks them up. Handlers must be
idempotent — ``service.award_xp`` dedupes on the event id, so redelivery is safe.
"""
from __future__ import annotations

import logging

from apps.events import types
from apps.events.consumer import Event, handler

from .service import award_xp

logger = logging.getLogger(__name__)

# XP amounts per action (kept here so the curve is one place to tune).
XP_SESSION_MENTOR = 50
XP_SESSION_STUDENT = 30
XP_REVIEW_AUTHOR = 10
XP_POST_CREATED = 15
XP_POST_LIKED_AUTHOR = 2


def _mentor_user_id(mentor_profile_id):
    """Resolve a MentorProfile id to its owning user id (core monolith query)."""
    if not mentor_profile_id:
        return None
    from apps.mentors.models import MentorProfile

    return (
        MentorProfile.objects.filter(id=mentor_profile_id)
        .values_list("user_id", flat=True)
        .first()
    )


@handler(types.SESSION_ATTENDED)
def award_session_attended(event: Event) -> None:
    """Both parties earn XP when a session is completed."""
    student_id = event.payload.get("student_id")
    if student_id:
        award_xp(
            user_id=student_id,
            points=XP_SESSION_STUDENT,
            reason=types.SESSION_ATTENDED,
            event_id=event.id,
        )
    mentor_user_id = _mentor_user_id(event.payload.get("mentor_id"))
    if mentor_user_id:
        award_xp(
            user_id=mentor_user_id,
            points=XP_SESSION_MENTOR,
            reason=types.SESSION_ATTENDED,
            event_id=event.id,
        )


@handler(types.SESSION_REVIEWED)
def award_session_reviewed(event: Event) -> None:
    """The student earns a little XP for leaving a review."""
    student_id = event.payload.get("student_id")
    if student_id:
        award_xp(
            user_id=student_id,
            points=XP_REVIEW_AUTHOR,
            reason=types.SESSION_REVIEWED,
            event_id=event.id,
        )


@handler(types.POST_CREATED)
def award_post_created(event: Event) -> None:
    """The author earns XP for sharing a post."""
    author_id = event.payload.get("author_id")
    if author_id:
        award_xp(
            user_id=author_id,
            points=XP_POST_CREATED,
            reason=types.POST_CREATED,
            event_id=event.id,
        )


@handler(types.POST_LIKED)
def award_post_liked(event: Event) -> None:
    """The post author earns a little XP when someone else likes their post."""
    author_id = event.payload.get("author_id")
    liker_id = event.payload.get("liker_id")
    if author_id and author_id != liker_id:
        award_xp(
            user_id=author_id,
            points=XP_POST_LIKED_AUTHOR,
            reason=types.POST_LIKED,
            event_id=event.id,
        )
