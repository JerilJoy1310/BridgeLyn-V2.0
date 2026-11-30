"""Admin panel serializers."""
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers

from apps.accounts.models import SuperAdminInvite, UserRole
from apps.mentors.serializers import MentorApplicationSerializer

User = get_user_model()


class SuperAdminInviteRequestSerializer(serializers.Serializer):
    """Issue an invite to a prospective super admin (existing admin only)."""

    email = serializers.EmailField()


class SuperAdminAcceptInviteSerializer(serializers.Serializer):
    """Accept an invite + create the super admin user."""

    token = serializers.CharField()
    full_name = serializers.CharField(max_length=150)
    password = serializers.CharField(write_only=True, validators=[validate_password])

    def validate(self, attrs: dict) -> dict:
        try:
            invite = SuperAdminInvite.objects.get(token=attrs["token"])
        except SuperAdminInvite.DoesNotExist as exc:
            raise serializers.ValidationError({"token": "Invalid invite token."}) from exc
        if invite.is_accepted:
            raise serializers.ValidationError({"token": "Invite already accepted."})
        if invite.is_expired:
            raise serializers.ValidationError({"token": "Invite expired."})
        attrs["invite"] = invite
        return attrs

    def create(self, validated_data: dict) -> User:
        invite: SuperAdminInvite = validated_data["invite"]
        user = User.objects.create_user(
            email=invite.email,
            password=validated_data["password"],
            full_name=validated_data["full_name"],
            role=UserRole.SUPER_ADMIN,
            is_staff=True,
            email_verified=True,
        )
        from django.utils import timezone

        invite.accepted_at = timezone.now()
        invite.accepted_by = user
        invite.save(update_fields=["accepted_at", "accepted_by"])
        return user


class MentorReviewDecisionSerializer(serializers.Serializer):
    """Admin decides on a pending mentor application."""

    APPROVE = "approve"
    REJECT = "reject"
    decision = serializers.ChoiceField(choices=(APPROVE, REJECT))
    notes = serializers.CharField(required=False, allow_blank=True)


# Re-export for the queue listing
__all__ = (
    "MentorApplicationSerializer",
    "MentorReviewDecisionSerializer",
    "SuperAdminAcceptInviteSerializer",
    "SuperAdminInviteRequestSerializer",
)
