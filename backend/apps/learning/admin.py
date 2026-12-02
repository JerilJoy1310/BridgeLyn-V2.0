from django.contrib import admin

from .models import Challenge, ChallengeSubmission, Concept, Enrollment, LearningPath, PathModule


@admin.register(LearningPath)
class LearningPathAdmin(admin.ModelAdmin):
    list_display = ("title", "track", "level", "hours", "is_published", "order")
    list_filter = ("level", "is_published")


@admin.register(PathModule)
class PathModuleAdmin(admin.ModelAdmin):
    list_display = ("title", "path", "order")


@admin.register(Concept)
class ConceptAdmin(admin.ModelAdmin):
    list_display = ("title", "module", "order", "minutes")
    search_fields = ("title", "slug")


@admin.register(Challenge)
class ChallengeAdmin(admin.ModelAdmin):
    list_display = ("title", "module", "minutes")


@admin.register(Enrollment)
class EnrollmentAdmin(admin.ModelAdmin):
    list_display = ("user", "path", "created_at", "completed_at")


@admin.register(ChallengeSubmission)
class ChallengeSubmissionAdmin(admin.ModelAdmin):
    list_display = ("user", "challenge", "url", "created_at")
