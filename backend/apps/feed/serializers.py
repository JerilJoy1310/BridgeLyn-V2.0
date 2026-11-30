"""Feed serializers."""
from __future__ import annotations

from rest_framework import serializers

from .models import Post


class PostSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source="author.get_full_name", read_only=True)
    author_role = serializers.CharField(source="author.role", read_only=True)
    liked_by_me = serializers.SerializerMethodField()
    repost_of_body = serializers.CharField(source="repost_of.body", read_only=True, default=None)
    repost_of_author = serializers.CharField(
        source="repost_of.author.get_full_name", read_only=True, default=None
    )

    class Meta:
        model = Post
        fields = [
            "id", "author", "author_name", "author_role", "body", "category",
            "like_count", "repost_count", "liked_by_me",
            "repost_of", "repost_of_body", "repost_of_author",
            "created_at",
        ]
        read_only_fields = fields

    def get_liked_by_me(self, obj) -> bool:
        liked_ids = self.context.get("liked_ids")
        if liked_ids is None:
            return False
        return obj.id in liked_ids


class CreatePostSerializer(serializers.Serializer):
    body = serializers.CharField(max_length=2000)
    category = serializers.CharField(max_length=40, required=False, allow_blank=True, default="")
