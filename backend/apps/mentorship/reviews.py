"""Reviews + endorsements (Phase 3, F-MNT-06/07).

A student reviews a **completed** session; submitting one recomputes the
mentor's ``average_rating`` from all their reviews. A student may also endorse a
mentor for a named skill. Both emit bus events (consumed later by
notifications/gamification — ADR-014); the core feature works without them.
"""
from __future__ import annotations

from decimal import Decimal

from django.db import IntegrityError, transaction
from django.db.models import Avg

from apps.events import publisher, types

from .models import MentorEndorsement, MentorSession, SessionReview, SessionStatus


class ReviewError(Exception):
    """Raised on an invalid review/endorsement (wrong actor, state, duplicate)."""


def recompute_average_rating(mentor) -> Decimal:
    """Recompute and persist ``mentor.average_rating`` from its reviews."""
    avg = SessionReview.objects.filter(mentor=mentor).aggregate(v=Avg("rating"))["v"] or 0
    value = Decimal(avg).quantize(Decimal("0.01"))
    mentor.__class__.objects.filter(pk=mentor.pk).update(average_rating=value)
    return value


def submit_review(
    *, session: MentorSession, student, rating: int, comment: str = ""
) -> SessionReview:
    """Create the student's review for a completed session and refresh the rating."""
    if session.student_id != student.id:
        raise ReviewError("Only the student on the session can review it.")
    if session.status != SessionStatus.COMPLETED:
        raise ReviewError("You can only review a completed session.")
    if not (1 <= rating <= 5):
        raise ReviewError("Rating must be between 1 and 5.")
    if SessionReview.objects.filter(session=session).exists():
        raise ReviewError("This session has already been reviewed.")

    with transaction.atomic():
        review = SessionReview.objects.create(
            session=session,
            mentor=session.mentor,
            student=student,
            rating=rating,
            comment=comment.strip(),
        )
        recompute_average_rating(session.mentor)
        publisher.publish_event(
            event_type=types.SESSION_REVIEWED,
            aggregate_type="mentor_session",
            aggregate_id=str(session.id),
            payload={
                "mentor_id": str(session.mentor_id),
                "student_id": str(student.id),
                "rating": rating,
            },
        )
    return review


def add_endorsement(*, mentor, endorser, skill: str) -> MentorEndorsement:
    """Endorse ``mentor`` for ``skill``; idempotent on (mentor, endorser, skill)."""
    skill = skill.strip()
    if not skill:
        raise ReviewError("Endorsement skill cannot be empty.")
    if mentor.user_id == endorser.id:
        raise ReviewError("You cannot endorse yourself.")

    try:
        with transaction.atomic():
            endorsement = MentorEndorsement.objects.create(
                mentor=mentor, endorser=endorser, skill=skill
            )
    except IntegrityError as exc:
        raise ReviewError("You have already endorsed this mentor for that skill.") from exc

    publisher.publish_event(
        event_type=types.MENTOR_ENDORSED,
        aggregate_type="mentor_profile",
        aggregate_id=str(mentor.id),
        payload={"mentor_id": str(mentor.id), "endorser_id": str(endorser.id), "skill": skill},
    )
    return endorsement
