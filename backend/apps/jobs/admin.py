from django.contrib import admin

from .models import Job, JobApplication


@admin.register(Job)
class JobAdmin(admin.ModelAdmin):
    list_display = ("title", "company", "employment_type", "work_mode", "is_open", "created_at")
    list_filter = ("employment_type", "work_mode", "is_open")
    search_fields = ("title", "company__name")


@admin.register(JobApplication)
class JobApplicationAdmin(admin.ModelAdmin):
    list_display = ("applicant", "job", "status", "ai_score", "created_at")
    list_filter = ("status",)
    search_fields = ("applicant__email", "job__title")
