from __future__ import annotations

from rest_framework import serializers

from .models import Event, EventCategory, EventMode, EventRegistration


class EventSerializer(serializers.ModelSerializer):
    host_name = serializers.CharField(source="host.get_full_name", read_only=True)
    is_full = serializers.BooleanField(read_only=True)

    class Meta:
        model = Event
        fields = [
            "id", "host", "host_name", "title", "description", "category", "mode",
            "starts_at", "ends_at", "location", "meeting_url", "capacity",
            "registration_count", "is_full", "created_at",
        ]
        read_only_fields = [
            "id", "host", "host_name", "registration_count", "is_full", "created_at",
        ]


class CreateEventSerializer(serializers.Serializer):
    title = serializers.CharField(max_length=200)
    description = serializers.CharField(required=False, allow_blank=True, default="")
    category = serializers.ChoiceField(choices=EventCategory.choices, default=EventCategory.MEETUP)
    mode = serializers.ChoiceField(choices=EventMode.choices, default=EventMode.ONLINE)
    starts_at = serializers.DateTimeField()
    ends_at = serializers.DateTimeField(required=False, allow_null=True)
    location = serializers.CharField(max_length=255, required=False, allow_blank=True, default="")
    meeting_url = serializers.URLField(required=False, allow_blank=True, default="")
    capacity = serializers.IntegerField(min_value=0, default=0)


class EventRegistrationSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source="user.get_full_name", read_only=True)

    class Meta:
        model = EventRegistration
        fields = ["id", "event", "user", "user_name", "created_at"]
        read_only_fields = fields
