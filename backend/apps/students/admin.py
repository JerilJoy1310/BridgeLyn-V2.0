from django.contrib import admin

from .models import StudentProfile


@admin.register(StudentProfile)
class StudentProfileAdmin(admin.ModelAdmin):
    list_display = ("user", "institution", "education_level", "onboarding_completed", "xp")
    list_filter = ("onboarding_completed", "education_level")
    search_fields = ("user__email", "institution")
    readonly_fields = ("id", "created_at", "updated_at")
