"""Verification request + decision flow (Phase 4).

Requests and decisions emit bus events; notifications consume
``verification.decided`` to tell the requester the outcome.
"""
from __future__ import annotations

from django.db import IntegrityError, transaction
from django.utils import timezone

from apps.events import publisher, types

from .models import VerificationRequest, VerificationStatus


class VerificationError(Exception):
    """Raised on an invalid verification operation (duplicate, bad transition)."""


def request_verification(
    *, user, kind: str, subject: str = "", note: str = "", evidence_url: str = "",
    document_url: str = "",
) -> VerificationRequest:
    """Open a verification request; one pending per (user, kind, subject)."""
    try:
        with transaction.atomic():
            req = VerificationRequest.objects.create(
                user=user, kind=kind, subject=subject.strip(), note=note.strip(),
                evidence_url=evidence_url.strip(), document_url=document_url.strip(),
            )
            publisher.publish_event(
                event_type=types.VERIFICATION_REQUESTED,
                aggregate_type="verification_request",
                aggregate_id=str(req.id),
                payload={"request_id": str(req.id), "user_id": str(user.id), "kind": kind},
            )
    except IntegrityError as exc:
        raise VerificationError(
            "You already have a pending request for this item."
        ) from exc
    return req


def decide(
    *, request: VerificationRequest, reviewer, approve: bool, note: str = ""
) -> VerificationRequest:
    """Approve or reject a pending request and notify the requester."""
    if request.status != VerificationStatus.PENDING:
        raise VerificationError("This request has already been decided.")
    new_status = VerificationStatus.APPROVED if approve else VerificationStatus.REJECTED
    with transaction.atomic():
        request.status = new_status
        request.reviewer = reviewer
        request.decision_note = note[:255]
        request.decided_at = timezone.now()
        request.save(update_fields=["status", "reviewer", "decision_note", "decided_at"])
        publisher.publish_event(
            event_type=types.VERIFICATION_DECIDED,
            aggregate_type="verification_request",
            aggregate_id=str(request.id),
            payload={
                "request_id": str(request.id),
                "user_id": str(request.user_id),
                "kind": request.kind,
                "subject": request.subject,
                "status": new_status,
            },
        )
    return request
