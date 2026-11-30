"""Mentorship availability + session models (Phase 3).

A mentor publishes recurring weekly **availability** windows in their own
timezone. A student books a **session** at a concrete instant (stored UTC); the
booking service (``booking.py``) validates the instant falls inside an
availability window and does not overlap an existing session — all timezone-aware.

F-MNT-01/02/03 (virtual / phone / in-person), F-MNT-05 (scheduling).
"""
from __future__ import annotations

import uuid
from datetime import timedelta

from django.conf import settings
from django.db import models
from django.utils import timezone


class SessionMode(models.TextChoices):
    VIRTUAL = "virtual", "Virtual (video)"      # F-MNT-01
    PHONE = "phone", "Phone"                      # F-MNT-02
    IN_PERSON = "in_person", "In person"          # F-MNT-03


class SessionStatus(models.TextChoices):
    REQUESTED = "requested", "Requested"
    CONFIRMED = "confirmed", "Confirmed"
    COMPLETED = "completed", "Completed"
    CANCELLED = "cancelled", "Cancelled"
    NO_SHOW = "no_show", "No-show"


# Statuses that still occupy the mentor's calendar (block overlapping bookings).
ACTIVE_SESSION_STATUSES = (SessionStatus.REQUESTED, SessionStatus.CONFIRMED)


class MentorAvailability(models.Model):
    """A recurring weekly window during which a mentor accepts sessions.

    Times are local to ``timezone``; the booking service converts a candidate
    UTC instant into this timezone before checking the weekday + window.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    mentor = models.ForeignKey(
        "mentors.MentorProfile",
        on_delete=models.CASCADE,
        related_name="availabilities",
    )

    # 0 = Monday … 6 = Sunday (matches datetime.date.weekday()).
    weekday = models.PositiveSmallIntegerField()
    start_time = models.TimeField()
    end_time = models.TimeField()
    # IANA timezone name, e.g. "Asia/Kolkata".
    timezone = models.CharField(max_length=64, default=settings.TIME_ZONE)

    is_active = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "mentorship_availability"
        ordering = ("weekday", "start_time")
        indexes = [models.Index(fields=["mentor", "weekday"])]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(end_time__gt=models.F("start_time")),
                name="availability_end_after_start",
            ),
            models.CheckConstraint(
                condition=models.Q(weekday__gte=0) & models.Q(weekday__lte=6),
                name="availability_weekday_range",
            ),
        ]

    def __str__(self) -> str:
        return (
            f"Availability<{self.mentor_id} wd={self.weekday} "
            f"{self.start_time}-{self.end_time} {self.timezone}>"
        )


class MentorSession(models.Model):
    """A booked mentorship session between a mentor and a student.

    ``scheduled_start``/``scheduled_end`` are timezone-aware UTC; ``scheduled_end``
    is derived from the duration and persisted so overlap queries stay a simple,
    indexable range check.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    mentor = models.ForeignKey(
        "mentors.MentorProfile",
        on_delete=models.CASCADE,
        related_name="sessions",
    )
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="mentor_sessions",
    )

    scheduled_start = models.DateTimeField()
    scheduled_end = models.DateTimeField()
    duration_minutes = models.PositiveSmallIntegerField(default=30)

    mode = models.CharField(max_length=12, choices=SessionMode.choices, default=SessionMode.VIRTUAL)
    status = models.CharField(
        max_length=12, choices=SessionStatus.choices, default=SessionStatus.REQUESTED, db_index=True
    )

    topic = models.CharField(max_length=200)
    student_notes = models.TextField(blank=True, default="")
    # Video room (Daily.co) for virtual sessions; in-person location otherwise.
    meeting_url = models.URLField(blank=True, default="")
    location = models.CharField(max_length=255, blank=True, default="")

    cancelled_reason = models.CharField(max_length=255, blank=True, default="")

    # Reminder bookkeeping (Phase 3) — set once the corresponding reminder has
    # been emitted so the beat sweep is idempotent and never double-notifies.
    reminder_24h_sent_at = models.DateTimeField(null=True, blank=True)
    reminder_1h_sent_at = models.DateTimeField(null=True, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "mentorship_session"
        ordering = ("-scheduled_start",)
        indexes = [
            models.Index(fields=["mentor", "scheduled_start"]),
            models.Index(fields=["student", "scheduled_start"]),
            models.Index(fields=["status", "scheduled_start"]),
        ]

    def __str__(self) -> str:
        return (
            f"Session<{self.mentor_id} x {self.student_id} @ "
            f"{self.scheduled_start:%Y-%m-%d %H:%M} {self.status}>"
        )

    def save(self, *args, **kwargs) -> None:
        # Keep scheduled_end consistent with start + duration.
        if self.scheduled_start and self.duration_minutes:
            self.scheduled_end = self.scheduled_start + timedelta(minutes=self.duration_minutes)
        super().save(*args, **kwargs)

    @property
    def is_active(self) -> bool:
        """True while the session still occupies the mentor's calendar."""
        return self.status in ACTIVE_SESSION_STATUSES

    @property
    def is_past(self) -> bool:
        return self.scheduled_end < timezone.now()


class SessionReview(models.Model):
    """A student's review of a completed session (F-MNT-07).

    One review per session. Creating one recomputes the mentor's
    ``average_rating`` (see ``reviews.submit_review``).
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    session = models.OneToOneField(
        MentorSession,
        on_delete=models.CASCADE,
        related_name="review",
    )
    mentor = models.ForeignKey(
        "mentors.MentorProfile",
        on_delete=models.CASCADE,
        related_name="reviews",
    )
    student = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="mentor_reviews",
    )

    rating = models.PositiveSmallIntegerField()  # 1..5
    comment = models.TextField(blank=True, default="")

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "mentorship_review"
        ordering = ("-created_at",)
        indexes = [models.Index(fields=["mentor", "created_at"])]
        constraints = [
            models.CheckConstraint(
                condition=models.Q(rating__gte=1) & models.Q(rating__lte=5),
                name="review_rating_range",
            ),
        ]

    def __str__(self) -> str:
        return f"Review<{self.mentor_id} {self.rating}★ by {self.student_id}>"


class MentorEndorsement(models.Model):
    """A student's skill endorsement of a mentor (F-MNT-06).

    Unique per (mentor, endorser, skill) so a student can endorse a mentor for
    several distinct skills but never double-count the same one.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    mentor = models.ForeignKey(
        "mentors.MentorProfile",
        on_delete=models.CASCADE,
        related_name="endorsements",
    )
    endorser = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="given_endorsements",
    )
    skill = models.CharField(max_length=80)

    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "mentorship_endorsement"
        ordering = ("-created_at",)
        constraints = [
            models.UniqueConstraint(
                fields=["mentor", "endorser", "skill"],
                name="unique_endorsement_per_skill",
            ),
        ]

    def __str__(self) -> str:
        return f"Endorsement<{self.mentor_id} '{self.skill}' by {self.endorser_id}>"
