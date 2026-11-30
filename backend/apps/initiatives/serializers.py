from __future__ import annotations

from rest_framework import serializers

from .models import Initiative, InitiativeInterest, InitiativeKind


class InitiativeSerializer(serializers.ModelSerializer):
    owner_name = serializers.CharField(source="owner.get_full_name", read_only=True)

    class Meta:
        model = Initiative
        fields = [
            "id", "owner", "owner_name", "kind", "title", "description", "category",
            "looking_for", "status", "interest_count", "created_at",
        ]
        read_only_fields = ["id", "owner", "owner_name", "interest_count", "created_at"]


class CreateInitiativeSerializer(serializers.Serializer):
    kind = serializers.ChoiceField(choices=InitiativeKind.choices, default=InitiativeKind.PROJECT)
    title = serializers.CharField(max_length=200)
    description = serializers.CharField(required=False, allow_blank=True, default="")
    category = serializers.CharField(max_length=60, required=False, allow_blank=True, default="")
    looking_for = serializers.ListField(child=serializers.CharField(), required=False, default=list)


class InterestSerializer(serializers.Serializer):
    message = serializers.CharField(required=False, allow_blank=True, default="", max_length=2000)


class InitiativeInterestSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source="user.get_full_name", read_only=True)

    class Meta:
        model = InitiativeInterest
        fields = ["id", "initiative", "user", "user_name", "message", "created_at"]
        read_only_fields = fields
