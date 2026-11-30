from django.contrib import admin

from .models import AdminAuditLog


@admin.register(AdminAuditLog)
class AdminAuditLogAdmin(admin.ModelAdmin):
    list_display = ("created_at", "actor", "action", "target_type", "target_id")
    list_filter = ("action", "target_type")
    search_fields = ("actor__email", "action", "target_id")
    readonly_fields = ("id", "actor", "action", "target_type", "target_id", "metadata", "created_at")
    ordering = ("-created_at",)
