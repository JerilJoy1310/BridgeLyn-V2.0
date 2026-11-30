"""Bus handlers that create in-app notifications (Phase 3.5).

Imported by ``apps.events.handlers`` so ``run_event_consumer`` registers them.
Idempotent via ``create_notification`` (dedupes on the bus event id).
"""
from __future__ import annotations

import logging

from django.contrib.auth import get_user_model

from apps.events import types
from apps.events.consumer import Event, handler

from .content import content_for_requested
from .service import create_notification, send_email_best_effort

logger = logging.getLogger(__name__)
User = get_user_model()


def _email_for(user_id) -> str:
    return User.objects.filter(id=user_id).values_list("email", flat=True).first() or ""


@handler(types.NOTIFICATION_REQUESTED)
def on_notification_requested(event: Event) -> None:
    """Fan a requested notification out to each recipient (in-app + email)."""
    kind, title, body = content_for_requested(event.payload)
    data = {k: v for k, v in event.payload.items() if k != "recipient_user_ids"}
    for user_id in event.payload.get("recipient_user_ids", []):
        _, created = create_notification(
            recipient_id=user_id,
            kind=kind,
            title=title,
            body=body,
            data=data,
            event_id=event.id,
        )
        if created:
            send_email_best_effort(to_email=_email_for(user_id), subject=title, body=body)


@handler(types.JOB_APPLICATION_SUBMITTED)
def on_job_application_submitted(event: Event) -> None:
    """Notify the recruiter who posted the job of a new applicant."""
    recruiter_id = event.payload.get("recruiter_user_id")
    if not recruiter_id:
        return
    create_notification(
        recipient_id=recruiter_id,
        kind="job_application",
        title="New job application",
        body=f"A candidate applied to '{event.payload.get('job_title', 'your job')}'.",
        data={"job_id": event.payload.get("job_id", "")},
        event_id=event.id,
    )


@handler(types.JOB_APPLICATION_STATUS_CHANGED)
def on_job_application_status_changed(event: Event) -> None:
    """Notify the applicant when their application status changes."""
    applicant_id = event.payload.get("applicant_id")
    if not applicant_id:
        return
    status = event.payload.get("status", "updated")
    create_notification(
        recipient_id=applicant_id,
        kind="application_status",
        title="Application update",
        body=f"Your application to '{event.payload.get('job_title', 'a job')}' is now {status}.",
        data={"job_id": event.payload.get("job_id", ""), "status": status},
        event_id=event.id,
    )


@handler(types.VERIFICATION_DECIDED)
def on_verification_decided(event: Event) -> None:
    """Notify the requester of a verification decision."""
    user_id = event.payload.get("user_id")
    if not user_id:
        return
    status = event.payload.get("status", "updated")
    kind = event.payload.get("kind", "verification")
    create_notification(
        recipient_id=user_id,
        kind="verification_decided",
        title="Verification update",
        body=f"Your {kind} verification was {status}.",
        data={"request_id": event.payload.get("request_id", ""), "status": status},
        event_id=event.id,
    )


@handler(types.SESSION_REVIEWED)
def on_session_reviewed(event: Event) -> None:
    """Notify the mentor that they received a review."""
    from apps.mentors.models import MentorProfile

    mentor_user_id = (
        MentorProfile.objects.filter(id=event.payload.get("mentor_id"))
        .values_list("user_id", flat=True)
        .first()
    )
    if not mentor_user_id:
        return
    rating = event.payload.get("rating")
    create_notification(
        recipient_id=mentor_user_id,
        kind="session_reviewed",
        title="You received a review",
        body=f"A student rated a session {rating}/5." if rating else "You received a new review.",
        data={"session_id": event.payload.get("aggregate_id", "")},
        event_id=event.id,
    )
