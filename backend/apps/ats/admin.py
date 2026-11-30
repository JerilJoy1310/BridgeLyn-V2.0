from django.contrib import admin

from .models import ResumeAnalysis


@admin.register(ResumeAnalysis)
class ResumeAnalysisAdmin(admin.ModelAdmin):
    list_display = (
        "student",
        "filename",
        "ats_compatibility",
        "quality_score",
        "industry_match",
        "target_role",
        "created_at",
    )
    list_filter = ("source_format", "target_role")
    search_fields = ("student__email", "filename")
    readonly_fields = ("id", "extracted_text", "created_at", "sections_found", "missing_skills")
