from django.contrib import admin

from .models import ShowcaseProject


@admin.register(ShowcaseProject)
class ShowcaseProjectAdmin(admin.ModelAdmin):
    list_display = ("title", "owner", "is_published", "created_at")
    list_filter = ("is_published",)
    search_fields = ("owner__email", "title")
