from django.contrib import admin

from .models import CareerRoadmap, SkillGapReport


@admin.register(CareerRoadmap)
class CareerRoadmapAdmin(admin.ModelAdmin):
    list_display = ("student", "target_role", "model_used", "mocked", "created_at")
    list_filter = ("mocked", "model_used")
    search_fields = ("student__email", "target_role")
    readonly_fields = ("id", "created_at", "payload")


@admin.register(SkillGapReport)
class SkillGapReportAdmin(admin.ModelAdmin):
    list_display = ("student", "target_role", "overall_readiness", "mocked", "created_at")
    list_filter = ("mocked",)
    search_fields = ("student__email", "target_role")
    readonly_fields = ("id", "created_at", "payload")
