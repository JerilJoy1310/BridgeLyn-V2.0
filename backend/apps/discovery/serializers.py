from __future__ import annotations

from rest_framework import serializers

from apps.students.models import StudentProfile

from .models import ProfileView
from .service import approved_badges


class CandidateSerializer(serializers.ModelSerializer):
    """A student profile as a talent-search result / public candidate card."""

    full_name = serializers.CharField(source="user.get_full_name", read_only=True)
    user_id = serializers.UUIDField(source="user.id", read_only=True)
    badges = serializers.SerializerMethodField()

    class Meta:
        model = StudentProfile
        fields = [
            "user_id", "full_name", "institution", "education_level", "graduation_year",
            "skills", "target_roles", "target_domains", "xp", "reputation_score", "badges",
        ]

    def get_badges(self, obj) -> list[str]:
        return approved_badges(obj.user_id)


class ProfileViewerSerializer(serializers.ModelSerializer):
    viewer_name = serializers.CharField(source="viewer.get_full_name", read_only=True)
    viewer_role = serializers.CharField(source="viewer.role", read_only=True)

    class Meta:
        model = ProfileView
        fields = ["viewer_name", "viewer_role", "viewed_on", "created_at"]
        read_only_fields = fields
