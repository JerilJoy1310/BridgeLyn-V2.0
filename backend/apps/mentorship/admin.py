"""Admin views for mentorship availability + sessions."""
from __future__ import annotations

from django.contrib import admin

from .models import MentorAvailability, MentorSession


@admin.register(MentorAvailability)
class MentorAvailabilityAdmin(admin.ModelAdmin):
    list_display = ("mentor", "weekday", "start_time", "end_time", "timezone", "is_active")
    list_filter = ("is_active", "weekday")
    search_fields = ("mentor__user__email",)


@admin.register(MentorSession)
class MentorSessionAdmin(admin.ModelAdmin):
    list_display = ("mentor", "student", "scheduled_start", "duration_minutes", "mode", "status")
    list_filter = ("status", "mode")
    search_fields = ("mentor__user__email", "student__email", "topic")
    readonly_fields = ("scheduled_end", "created_at", "updated_at")
    ordering = ("-scheduled_start",)
