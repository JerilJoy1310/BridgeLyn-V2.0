from __future__ import annotations

from rest_framework import serializers

from .models import CommunityLink


class CommunityLinkSerializer(serializers.ModelSerializer):
    class Meta:
        model = CommunityLink
        fields = ["id", "title", "url", "description", "category", "is_active", "created_at"]
        read_only_fields = ["id", "created_at"]
