"""Session status transitions (Phase 3).

Centralises the state machine so views stay thin and the allowed moves + side
effects live in one tested place. On completion the mentor's
``sessions_completed`` counter is bumped and ``session.attended`` is emitted
(F-MNT-06/07 reviews + gamification consume it later).
"""
from __future__ import annotations

from django.db import transaction
from django.db.models import F

from apps.events import publisher, types

from . import video
from .models import MentorSession, SessionMode, SessionStatus


class TransitionError(Exception):
    """Raised on a disallowed transition or unauthorized actor."""


# action -> (from_statuses, to_status, mentor_only)
_TRANSITIONS = {
    "confirm": ((SessionStatus.REQUESTED,), SessionStatus.CONFIRMED, True),
    "complete": ((SessionStatus.CONFIRMED,), SessionStatus.COMPLETED, True),
    "no_show": ((SessionStatus.CONFIRMED,), SessionStatus.NO_SHOW, True),
    # Either party may cancel a not-yet-finished session.
    "cancel": ((SessionStatus.REQUESTED, SessionStatus.CONFIRMED), SessionStatus.CANCELLED, False),
}


def _is_mentor_party(session: MentorSession, user) -> bool:
    return session.mentor.user_id == user.id


def _is_student_party(session: MentorSession, user) -> bool:
    return session.student_id == user.id


def transition_session(
    *, session: MentorSession, action: str, actor, reason: str = ""
) -> MentorSession:
    """Apply ``action`` to ``session`` on behalf of ``actor``. Raises TransitionError."""
    rule = _TRANSITIONS.get(action)
    if rule is None:
        raise TransitionError(f"Unknown action: {action!r}")
    from_statuses, to_status, mentor_only = rule

    if not (_is_mentor_party(session, actor) or _is_student_party(session, actor)):
        raise TransitionError("You are not a participant in this session.")
    if mentor_only and not _is_mentor_party(session, actor):
        raise TransitionError(f"Only the mentor can {action} a session.")
    if session.status not in from_statuses:
        raise TransitionError(
            f"Cannot {action} a session in status '{session.status}'."
        )

    with transaction.atomic():
        session.status = to_status
        update_fields = ["status", "updated_at"]

        if action == "cancel":
            session.cancelled_reason = reason[:255]
            update_fields.append("cancelled_reason")

        # Mint a video room when a virtual session is confirmed (F-MNT-01).
        if to_status == SessionStatus.CONFIRMED and session.mode == SessionMode.VIRTUAL:
            session.meeting_url, _ = video.create_room(session_id=str(session.id))
            update_fields.append("meeting_url")

        session.save(update_fields=update_fields)

        if to_status == SessionStatus.COMPLETED:
            MentorProfile = session.mentor.__class__
            MentorProfile.objects.filter(pk=session.mentor_id).update(
                sessions_completed=F("sessions_completed") + 1
            )
            publisher.publish_event(
                event_type=types.SESSION_ATTENDED,
                aggregate_type="mentor_session",
                aggregate_id=str(session.id),
                payload={
                    "mentor_id": str(session.mentor_id),
                    "student_id": str(session.student_id),
                },
            )
    return session
