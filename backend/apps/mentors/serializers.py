"""Mentor API serializers."""
from rest_framework import serializers

from .models import MentorApplication, MentorProfile


class MentorApplicationCreateSerializer(serializers.ModelSerializer):
    """AUTH-02 application form."""

    class Meta:
        model = MentorApplication
        fields = (
            "linkedin_url",
            "current_title",
            "current_company",
            "years_of_experience",
            "primary_domain",
            "secondary_domains",
            "bio",
            "motivation",
            "identity_document_url",
        )


class MentorApplicationSerializer(serializers.ModelSerializer):
    """Read-only application view (for the applicant)."""

    user_email = serializers.EmailField(source="user.email", read_only=True)

    class Meta:
        model = MentorApplication
        fields = (
            "id",
            "user_email",
            "linkedin_url",
            "current_title",
            "current_company",
            "years_of_experience",
            "primary_domain",
            "secondary_domains",
            "bio",
            "motivation",
            "status",
            "review_notes",
            "reviewed_at",
            "created_at",
        )
        read_only_fields = fields


class MentorProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = MentorProfile
        fields = (
            "id",
            "headline",
            "bio",
            "primary_domain",
            "secondary_domains",
            "years_of_experience",
            "linkedin_url",
            "is_verified",
            "is_accepting_sessions",
            "verified_at",
            "sessions_completed",
            "average_rating",
            "created_at",
        )
        read_only_fields = (
            "id",
            "is_verified",
            "verified_at",
            "sessions_completed",
            "average_rating",
            "created_at",
        )
