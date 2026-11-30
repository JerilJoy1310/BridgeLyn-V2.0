"""Student API serializers."""
from rest_framework import serializers

from .models import StudentProfile


class StudentProfileSerializer(serializers.ModelSerializer):
    class Meta:
        model = StudentProfile
        fields = (
            "id",
            "institution",
            "education_level",
            "graduation_year",
            "target_roles",
            "target_domains",
            "skills",
            "interests",
            "onboarding_completed",
            "onboarding_completed_at",
            "xp",
            "reputation_score",
            "created_at",
            "updated_at",
        )
        read_only_fields = (
            "id",
            "onboarding_completed",
            "onboarding_completed_at",
            "xp",
            "reputation_score",
            "created_at",
            "updated_at",
        )


class OnboardingSubmitSerializer(serializers.ModelSerializer):
    """Onboarding wizard payload — submits all fields at once."""

    class Meta:
        model = StudentProfile
        fields = (
            "institution",
            "education_level",
            "graduation_year",
            "target_roles",
            "target_domains",
            "skills",
            "interests",
        )
