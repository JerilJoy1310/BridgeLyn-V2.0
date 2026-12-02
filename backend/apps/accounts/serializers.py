"""Serializers for auth + user resources."""
from __future__ import annotations

from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from rest_framework import serializers
from rest_framework_simplejwt.serializers import TokenObtainPairSerializer

from .models import UserRole

User = get_user_model()


class UserSerializer(serializers.ModelSerializer):
    """Public representation of a user — never includes the password."""

    class Meta:
        model = User
        fields = (
            "id",
            "email",
            "full_name",
            "role",
            "language",
            "email_verified",
            "date_joined",
        )
        read_only_fields = (
            "id",
            "role",
            "language",
            "email_verified",
            "date_joined",
        )


class MeUpdateSerializer(serializers.ModelSerializer):
    """What a signed-in person may change about themselves: name and language."""

    class Meta:
        model = User
        fields = ("full_name", "language")


class StudentRegistrationSerializer(serializers.ModelSerializer):
    """AUTH-01: student self-registration."""

    password = serializers.CharField(write_only=True, required=True, validators=[validate_password])

    class Meta:
        model = User
        fields = ("email", "full_name", "password")

    def create(self, validated_data: dict) -> User:
        return User.objects.create_user(
            email=validated_data["email"],
            password=validated_data["password"],
            full_name=validated_data.get("full_name", ""),
            role=UserRole.STUDENT,
        )


class BridgelynTokenObtainPairSerializer(TokenObtainPairSerializer):
    """JWT serializer that embeds the user's role into the access token."""

    @classmethod
    def get_token(cls, user):
        token = super().get_token(user)
        token["role"] = user.role
        token["email"] = user.email
        token["email_verified"] = user.email_verified
        return token

    def validate(self, attrs: dict) -> dict:
        data = super().validate(attrs)
        data["user"] = UserSerializer(self.user).data
        return data


class EmailVerificationSerializer(serializers.Serializer):
    token = serializers.CharField(required=True)


class PasswordChangeSerializer(serializers.Serializer):
    current_password = serializers.CharField(required=True)
    new_password = serializers.CharField(required=True, validators=[validate_password])


class GoogleAuthSerializer(serializers.Serializer):
    """POST /api/auth/google/ — body shape."""

    id_token = serializers.CharField(required=True)
    role = serializers.ChoiceField(
        choices=(UserRole.STUDENT, UserRole.RECRUITER),
        required=False,
        help_text="Role to assign if this is a new user. Default: student.",
    )


class LinkedInAuthSerializer(serializers.Serializer):
    """POST /api/auth/linkedin/ — body shape."""

    code = serializers.CharField(required=True)
    redirect_uri = serializers.CharField(required=True)
    role = serializers.ChoiceField(
        choices=(UserRole.STUDENT, UserRole.MENTOR, UserRole.RECRUITER),
        required=False,
        help_text="Role to assign if this is a new user. Default: student.",
    )
