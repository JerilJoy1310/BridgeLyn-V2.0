from __future__ import annotations

from rest_framework import serializers

from .models import VerificationKind, VerificationRequest


class VerificationRequestSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source="user.get_full_name", read_only=True)

    class Meta:
        model = VerificationRequest
        fields = [
            "id", "user", "user_name", "kind", "subject", "note", "evidence_url",
            "document_url", "status", "decision_note", "created_at", "decided_at",
        ]
        read_only_fields = ["id", "user", "user_name", "status", "decision_note",
                            "created_at", "decided_at"]


class CreateVerificationSerializer(serializers.Serializer):
    kind = serializers.ChoiceField(choices=VerificationKind.choices)
    subject = serializers.CharField(max_length=160, required=False, allow_blank=True, default="")
    note = serializers.CharField(max_length=2000, required=False, allow_blank=True, default="")
    evidence_url = serializers.URLField(required=False, allow_blank=True, default="")
    document_url = serializers.URLField(required=False, allow_blank=True, default="")


class DecideSerializer(serializers.Serializer):
    approve = serializers.BooleanField()
    note = serializers.CharField(max_length=255, required=False, allow_blank=True, default="")
