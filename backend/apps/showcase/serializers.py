from __future__ import annotations

from rest_framework import serializers

from .models import ShowcaseProject


class ShowcaseProjectSerializer(serializers.ModelSerializer):
    owner_name = serializers.CharField(source="owner.get_full_name", read_only=True)

    class Meta:
        model = ShowcaseProject
        fields = [
            "id", "owner", "owner_name", "title", "description",
            "url", "repo_url", "tags", "is_published", "created_at",
        ]
        read_only_fields = ["id", "owner", "owner_name", "created_at"]
