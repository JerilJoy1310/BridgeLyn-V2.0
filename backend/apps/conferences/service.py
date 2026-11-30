"""Events & Conferences write operations (Phase 6).

Registering notifies the host via the bus (reusing ``notification.requested``).
Capacity + duplicate checks run under a row lock so a full event can't be
over-subscribed by concurrent registrations.
"""
from __future__ import annotations

from django.db import IntegrityError, transaction
from django.db.models import F

from apps.events import publisher, types

from .models import Event, EventRegistration


class EventError(Exception):
    """Raised on an invalid event operation (full, past, duplicate)."""


def create_event(*, host, **fields) -> Event:
    return Event.objects.create(host=host, **fields)


def register(*, event: Event, user) -> EventRegistration:
    """Register a user for an event; guards published/past/full/duplicate."""
    if not event.is_published:
        raise EventError("This event isn't open for registration.")
    if event.is_past:
        raise EventError("This event has already started.")

    try:
        with transaction.atomic():
            locked = Event.objects.select_for_update().get(pk=event.pk)
            if locked.is_full:
                raise EventError("This event is full.")
            registration = EventRegistration.objects.create(event=locked, user=user)
            Event.objects.filter(pk=locked.pk).update(
                registration_count=F("registration_count") + 1
            )
            publisher.publish_event(
                event_type=types.NOTIFICATION_REQUESTED,
                aggregate_type="event",
                aggregate_id=str(locked.pk),
                payload={
                    "kind": "event_registration",
                    "title": "New event registration",
                    "body": f"Someone registered for '{locked.title}'.",
                    "recipient_user_ids": [str(locked.host_id)],
                },
            )
    except IntegrityError as exc:
        raise EventError("You're already registered for this event.") from exc
    return registration


def cancel_registration(*, event: Event, user) -> bool:
    """Cancel a registration. Returns True if one was removed."""
    with transaction.atomic():
        deleted, _ = EventRegistration.objects.filter(event=event, user=user).delete()
        if deleted:
            Event.objects.filter(pk=event.pk, registration_count__gt=0).update(
                registration_count=F("registration_count") - 1
            )
        return bool(deleted)
