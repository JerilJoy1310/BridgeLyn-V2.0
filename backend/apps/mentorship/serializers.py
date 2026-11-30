"""Serializers for mentorship availability, browse, and sessions."""
from __future__ import annotations

from rest_framework import serializers

from apps.mentors.models import MentorProfile

from .models import (
    MentorAvailability,
    MentorEndorsement,
    MentorSession,
    SessionMode,
    SessionReview,
)


class MentorAvailabilitySerializer(serializers.ModelSerializer):
    """Mentor-managed weekly availability windows."""

    class Meta:
        model = MentorAvailability
        fields = ["id", "weekday", "start_time", "end_time", "timezone", "is_active"]
        read_only_fields = ["id"]

    def validate(self, data):
        start = data.get("start_time")
        end = data.get("end_time")
        if start is not None and end is not None and end <= start:
            raise serializers.ValidationError("end_time must be after start_time.")
        weekday = data.get("weekday")
        if weekday is not None and not (0 <= weekday <= 6):
            raise serializers.ValidationError("weekday must be 0 (Mon) .. 6 (Sun).")
        return data


class MentorBrowseSerializer(serializers.ModelSerializer):
    """Public mentor card for the browse/matching list."""

    full_name = serializers.CharField(source="user.get_full_name", read_only=True)

    class Meta:
        model = MentorProfile
        fields = [
            "id", "full_name", "headline", "primary_domain", "secondary_domains",
            "years_of_experience", "average_rating", "sessions_completed",
            "is_accepting_sessions",
        ]


class MentorSessionSerializer(serializers.ModelSerializer):
    """Read serializer for a booked session."""

    mentor_name = serializers.CharField(source="mentor.user.get_full_name", read_only=True)
    student_name = serializers.CharField(source="student.get_full_name", read_only=True)

    class Meta:
        model = MentorSession
        fields = [
            "id", "mentor", "mentor_name", "student", "student_name",
            "scheduled_start", "scheduled_end", "duration_minutes",
            "mode", "status", "topic", "student_notes", "meeting_url",
            "location", "cancelled_reason", "created_at",
        ]
        read_only_fields = fields


class BookSessionSerializer(serializers.Serializer):
    """Write serializer for booking — the view delegates to booking.book_session."""

    mentor = serializers.UUIDField()
    scheduled_start = serializers.DateTimeField()
    duration_minutes = serializers.IntegerField(min_value=15, max_value=240, default=30)
    mode = serializers.ChoiceField(choices=SessionMode.choices, default=SessionMode.VIRTUAL)
    topic = serializers.CharField(max_length=200)
    student_notes = serializers.CharField(required=False, allow_blank=True, default="")


class SessionTransitionSerializer(serializers.Serializer):
    """Write serializer for a session status transition."""

    action = serializers.ChoiceField(choices=["confirm", "complete", "no_show", "cancel"])
    reason = serializers.CharField(required=False, allow_blank=True, default="", max_length=255)


class SessionReviewSerializer(serializers.ModelSerializer):
    """Read serializer for a session review (F-MNT-07)."""

    student_name = serializers.CharField(source="student.get_full_name", read_only=True)

    class Meta:
        model = SessionReview
        fields = [
            "id", "session", "mentor", "student", "student_name",
            "rating", "comment", "created_at",
        ]
        read_only_fields = fields


class SubmitReviewSerializer(serializers.Serializer):
    """Write serializer for submitting a review."""

    rating = serializers.IntegerField(min_value=1, max_value=5)
    comment = serializers.CharField(required=False, allow_blank=True, default="", max_length=2000)


class MentorEndorsementSerializer(serializers.ModelSerializer):
    """Read serializer for a mentor endorsement (F-MNT-06)."""

    endorser_name = serializers.CharField(source="endorser.get_full_name", read_only=True)

    class Meta:
        model = MentorEndorsement
        fields = ["id", "mentor", "endorser", "endorser_name", "skill", "created_at"]
        read_only_fields = fields


class SubmitEndorsementSerializer(serializers.Serializer):
    """Write serializer for endorsing a mentor for a skill."""

    skill = serializers.CharField(max_length=80)
