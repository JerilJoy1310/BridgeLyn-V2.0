from __future__ import annotations

from rest_framework import serializers

from .models import SupportTicket, TicketCategory, TicketMessage, TicketPriority, TicketStatus


class TicketMessageSerializer(serializers.ModelSerializer):
    author_name = serializers.CharField(source="author.get_full_name", read_only=True)

    class Meta:
        model = TicketMessage
        fields = ["id", "author", "author_name", "body", "from_staff", "created_at"]
        read_only_fields = fields


class SupportTicketSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source="user.get_full_name", read_only=True)
    message_count = serializers.IntegerField(source="messages.count", read_only=True)

    class Meta:
        model = SupportTicket
        fields = [
            "id", "user", "user_name", "category", "subject", "priority", "status",
            "is_confidential", "message_count", "created_at", "updated_at",
        ]
        read_only_fields = fields


class TicketDetailSerializer(SupportTicketSerializer):
    messages = TicketMessageSerializer(many=True, read_only=True)

    class Meta(SupportTicketSerializer.Meta):
        fields = [*SupportTicketSerializer.Meta.fields, "messages"]


class CreateTicketSerializer(serializers.Serializer):
    category = serializers.ChoiceField(
        choices=TicketCategory.choices, default=TicketCategory.GENERAL
    )
    subject = serializers.CharField(max_length=200)
    body = serializers.CharField(max_length=4000)
    priority = serializers.ChoiceField(
        choices=TicketPriority.choices, default=TicketPriority.NORMAL
    )


class ReplySerializer(serializers.Serializer):
    body = serializers.CharField(max_length=4000)


class StatusSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=TicketStatus.choices)
