from django.contrib import admin

from .models import XPAward, XPProfile


@admin.register(XPProfile)
class XPProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "total_xp", "level", "updated_at")
    search_fields = ("user__email",)
    ordering = ("-total_xp",)


@admin.register(XPAward)
class XPAwardAdmin(admin.ModelAdmin):
    list_display = ("user", "points", "reason", "event_id", "created_at")
    search_fields = ("user__email", "event_id", "reason")
    list_filter = ("reason",)
