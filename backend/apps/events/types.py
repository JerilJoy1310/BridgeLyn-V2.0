"""Event-type registry and stream naming for the Bridgelyn event bus (ADR-014).

A single Redis Stream carries every domain event; each message includes its
``event_type`` so consumers can filter to the subset they care about. This is
sufficient at the target scale (~10k students); per-topic streams can be
introduced later without changing the publisher/consumer contract.

Event types use a ``<aggregate>.<past-tense-verb>`` convention. Keep this list
the single source of truth — :func:`is_known_event` guards the publisher so a
typo'd event type fails fast instead of leaking onto the bus.
"""
from __future__ import annotations

from typing import Final

# --- Identity / accounts ----------------------------------------------------
USER_REGISTERED: Final = "user.registered"
USER_VERIFIED: Final = "user.verified"

# --- Engagement layer (Phase 3.5 — Feed / Gamification / Notifications) -----
POST_CREATED: Final = "post.created"
POST_LIKED: Final = "post.liked"
POST_REPOSTED: Final = "post.reposted"
PROFILE_VIEWED: Final = "profile.viewed"

# --- Mentorship (Phase 3) ---------------------------------------------------
SESSION_BOOKED: Final = "session.booked"
SESSION_ATTENDED: Final = "session.attended"
SESSION_REVIEWED: Final = "session.reviewed"
MENTOR_ENDORSED: Final = "mentor.endorsed"

# --- Opportunities (Phase 4 — Jobs / Verification) --------------------------
JOB_POSTED: Final = "job.posted"
JOB_APPLICATION_SUBMITTED: Final = "job.application_submitted"
JOB_APPLICATION_STATUS_CHANGED: Final = "job.application_status_changed"
VERIFICATION_REQUESTED: Final = "verification.requested"
VERIFICATION_DECIDED: Final = "verification.decided"

# --- Notifications ----------------------------------------------------------
NOTIFICATION_REQUESTED: Final = "notification.requested"


KNOWN_EVENT_TYPES: Final[frozenset[str]] = frozenset(
    {
        USER_REGISTERED,
        USER_VERIFIED,
        POST_CREATED,
        POST_LIKED,
        POST_REPOSTED,
        PROFILE_VIEWED,
        SESSION_BOOKED,
        SESSION_ATTENDED,
        SESSION_REVIEWED,
        MENTOR_ENDORSED,
        JOB_POSTED,
        JOB_APPLICATION_SUBMITTED,
        JOB_APPLICATION_STATUS_CHANGED,
        VERIFICATION_REQUESTED,
        VERIFICATION_DECIDED,
        NOTIFICATION_REQUESTED,
    }
)


def is_known_event(event_type: str) -> bool:
    """True if ``event_type`` is a registered event the bus will accept."""
    return event_type in KNOWN_EVENT_TYPES
