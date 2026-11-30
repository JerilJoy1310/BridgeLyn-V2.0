from django.contrib import admin

from .models import VerificationRequest


@admin.register(VerificationRequest)
class VerificationRequestAdmin(admin.ModelAdmin):
    list_display = ("user", "kind", "subject", "status", "reviewer", "created_at")
    list_filter = ("kind", "status")
    search_fields = ("user__email", "subject")
