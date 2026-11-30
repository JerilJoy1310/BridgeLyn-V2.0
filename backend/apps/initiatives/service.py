"""Initiatives Hub write operations (Phase 4).

Expressing interest notifies the owner via the bus (reusing
``notification.requested`` so no new consumer is needed).
"""
from __future__ import annotations

from django.db import IntegrityError, transaction
from django.db.models import F

from apps.events import publisher, types

from .models import Initiative, InitiativeInterest


class InitiativeError(Exception):
    """Raised on an invalid initiatives operation (duplicate interest, own initiative)."""


def create_initiative(*, owner, **fields) -> Initiative:
    return Initiative.objects.create(owner=owner, **fields)


def express_interest(*, initiative: Initiative, user, message: str = "") -> InitiativeInterest:
    """Register interest; one per (initiative, user). Notifies the owner."""
    if initiative.owner_id == user.id:
        raise InitiativeError("You can't express interest in your own initiative.")
    try:
        with transaction.atomic():
            interest = InitiativeInterest.objects.create(
                initiative=initiative, user=user, message=message.strip()
            )
            Initiative.objects.filter(pk=initiative.pk).update(
                interest_count=F("interest_count") + 1
            )
            publisher.publish_event(
                event_type=types.NOTIFICATION_REQUESTED,
                aggregate_type="initiative",
                aggregate_id=str(initiative.id),
                payload={
                    "kind": "initiative_interest",
                    "title": "New interest in your initiative",
                    "body": f"Someone is interested in '{initiative.title}'.",
                    "recipient_user_ids": [str(initiative.owner_id)],
                },
            )
    except IntegrityError as exc:
        raise InitiativeError("You've already expressed interest in this initiative.") from exc
    return interest
