"""Read-only admin view of the outbox for operational visibility."""
from __future__ import annotations

from django.contrib import admin

from .models import OutboxEvent


@admin.register(OutboxEvent)
class OutboxEventAdmin(admin.ModelAdmin):
    list_display = (
        "event_type", "aggregate_type", "aggregate_id",
        "status", "attempts", "created_at", "published_at",
    )
    list_filter = ("status", "event_type")
    search_fields = ("aggregate_id", "event_type")
    readonly_fields = (
        "id", "event_type", "aggregate_type", "aggregate_id", "payload",
        "status", "attempts", "last_error", "created_at", "published_at",
    )
    ordering = ("-created_at",)

    def has_add_permission(self, request) -> bool:
        return False
