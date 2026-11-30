from django.contrib import admin

from .models import AssessmentResult


@admin.register(AssessmentResult)
class AssessmentResultAdmin(admin.ModelAdmin):
    list_display = ("user", "instrument", "created_at")
    search_fields = ("user__email",)
