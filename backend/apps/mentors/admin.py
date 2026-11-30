from django.contrib import admin

from .models import MentorApplication, MentorProfile


@admin.register(MentorApplication)
class MentorApplicationAdmin(admin.ModelAdmin):
    list_display = ("user", "current_title", "primary_domain", "status", "created_at")
    list_filter = ("status", "primary_domain")
    search_fields = ("user__email", "current_company", "current_title")
    readonly_fields = ("id", "created_at", "updated_at")


@admin.register(MentorProfile)
class MentorProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "primary_domain", "is_verified", "sessions_completed", "average_rating")
    list_filter = ("is_verified", "primary_domain", "is_accepting_sessions")
    search_fields = ("user__email",)
    readonly_fields = ("id", "created_at", "updated_at")
