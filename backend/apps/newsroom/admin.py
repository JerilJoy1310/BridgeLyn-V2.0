from django.contrib import admin

from .models import NewsStory


@admin.register(NewsStory)
class NewsStoryAdmin(admin.ModelAdmin):
    list_display = ("title", "category", "mocked", "is_published", "created_at")
    list_filter = ("category", "is_published", "mocked")
    search_fields = ("title",)
