"""Events & Conferences models (Phase 6).

Community events — conferences, workshops, fireside chats, meetups — that users
host and others register for. ``registration_count`` is denormalised so the
browse list and capacity checks stay cheap.
"""
from __future__ import annotations

import uuid

from django.conf import settings
from django.db import models
from django.utils import timezone


class EventCategory(models.TextChoices):
    CONFERENCE = "conference", "Conference"
    WORKSHOP = "workshop", "Workshop"
    FIRESIDE = "fireside", "Fireside chat"
    MEETUP = "meetup", "Meetup"


class EventMode(models.TextChoices):
    ONLINE = "online", "Online"
    IN_PERSON = "in_person", "In person"


class Event(models.Model):
    """A community event others can register for."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    host = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="hosted_events"
    )
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True, default="")
    category = models.CharField(
        max_length=12, choices=EventCategory.choices, default=EventCategory.MEETUP
    )
    mode = models.CharField(max_length=10, choices=EventMode.choices, default=EventMode.ONLINE)
    starts_at = models.DateTimeField()
    ends_at = models.DateTimeField(null=True, blank=True)
    location = models.CharField(max_length=255, blank=True, default="")
    meeting_url = models.URLField(blank=True, default="")
    # 0 = unlimited.
    capacity = models.PositiveIntegerField(default=0)
    registration_count = models.PositiveIntegerField(default=0)
    is_published = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "conferences_event"
        ordering = ("starts_at",)
        indexes = [models.Index(fields=["is_published", "starts_at"])]

    def __str__(self) -> str:
        return f"Event<{self.title} @ {self.starts_at:%Y-%m-%d}>"

    @property
    def is_full(self) -> bool:
        return self.capacity > 0 and self.registration_count >= self.capacity

    @property
    def is_past(self) -> bool:
        return self.starts_at < timezone.now()


class EventRegistration(models.Model):
    """A user's registration for an event. One per (event, user)."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    event = models.ForeignKey(Event, on_delete=models.CASCADE, related_name="registrations")
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="event_registrations"
    )
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "conferences_registration"
        ordering = ("-created_at",)
        constraints = [
            models.UniqueConstraint(fields=["event", "user"], name="unique_registration_per_event"),
        ]

    def __str__(self) -> str:
        return f"EventRegistration<{self.user_id} -> {self.event_id}>"
