from __future__ import annotations

from rest_framework import serializers

from .models import NewsStory


class NewsStorySerializer(serializers.ModelSerializer):
    class Meta:
        model = NewsStory
        fields = [
            "id", "title", "summary", "body", "key_takeaways", "category",
            "mocked", "created_at",
        ]
        read_only_fields = fields
