from django.contrib import admin

from .models import ResearchProfile, SavedPaper


@admin.register(SavedPaper)
class SavedPaperAdmin(admin.ModelAdmin):
    list_display = ("title", "user", "status", "year", "created_at")
    list_filter = ("status", "is_oa")


@admin.register(ResearchProfile)
class ResearchProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "orcid", "scholar_url", "updated_at")
