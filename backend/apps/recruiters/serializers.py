"""Recruiter serializers — registration + profile."""
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.db import transaction
from rest_framework import serializers

from apps.accounts.models import UserRole

from .models import Company, PlanTier, RecruiterProfile

User = get_user_model()


class RecruiterRegistrationSerializer(serializers.Serializer):
    """AUTH-03 — combined company + recruiter registration."""

    # User
    email = serializers.EmailField()
    full_name = serializers.CharField(max_length=150)
    password = serializers.CharField(write_only=True, validators=[validate_password])

    # Company
    company_name = serializers.CharField(max_length=200)
    company_domain = serializers.CharField(max_length=200)
    company_website = serializers.URLField(required=False, allow_blank=True)
    plan = serializers.ChoiceField(choices=PlanTier.choices, default=PlanTier.FREE)
    title = serializers.CharField(max_length=200, required=False, allow_blank=True)

    def validate(self, attrs: dict) -> dict:
        # Domain must match email host for self-serve verification.
        email_domain = attrs["email"].split("@")[1].lower()
        company_domain = attrs["company_domain"].lower().lstrip("@")
        if email_domain != company_domain:
            raise serializers.ValidationError(
                {"company_domain": "Company domain must match your email domain."}
            )
        attrs["company_domain"] = company_domain
        return attrs

    @transaction.atomic
    def create(self, validated_data: dict) -> User:
        company, _ = Company.objects.get_or_create(
            domain=validated_data["company_domain"],
            defaults={
                "name": validated_data["company_name"],
                "website": validated_data.get("company_website", ""),
                "plan": validated_data["plan"],
                "domain_verified": True,
            },
        )
        user = User.objects.create_user(
            email=validated_data["email"],
            password=validated_data["password"],
            full_name=validated_data["full_name"],
            role=UserRole.RECRUITER,
        )
        RecruiterProfile.objects.create(
            user=user,
            company=company,
            title=validated_data.get("title", ""),
        )
        return user


class CompanySerializer(serializers.ModelSerializer):
    class Meta:
        model = Company
        fields = ("id", "name", "domain", "website", "plan", "domain_verified")
        read_only_fields = ("id", "domain_verified")


class RecruiterProfileSerializer(serializers.ModelSerializer):
    company = CompanySerializer(read_only=True)

    class Meta:
        model = RecruiterProfile
        fields = ("id", "title", "company", "created_at")
        read_only_fields = ("id", "company", "created_at")
