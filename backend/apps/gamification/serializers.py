"""Serializers for the leaderboard + a user's own XP summary."""
from __future__ import annotations

from rest_framework import serializers

from .levels import xp_to_next_level
from .models import XPAward, XPProfile


class LeaderboardEntrySerializer(serializers.ModelSerializer):
    """A single leaderboard row. ``rank`` is injected by the view."""

    full_name = serializers.CharField(source="user.get_full_name", read_only=True)
    role = serializers.CharField(source="user.role", read_only=True)
    rank = serializers.IntegerField(read_only=True)

    class Meta:
        model = XPProfile
        fields = ["rank", "full_name", "role", "total_xp", "level"]


class XPAwardSerializer(serializers.ModelSerializer):
    class Meta:
        model = XPAward
        fields = ["points", "reason", "created_at"]


class MyXPSerializer(serializers.Serializer):
    """The current user's XP summary."""

    total_xp = serializers.IntegerField()
    level = serializers.IntegerField()
    rank = serializers.IntegerField()
    xp_to_next_level = serializers.SerializerMethodField()
    recent_awards = XPAwardSerializer(many=True)

    def get_xp_to_next_level(self, obj) -> int | None:
        return xp_to_next_level(obj["total_xp"])
