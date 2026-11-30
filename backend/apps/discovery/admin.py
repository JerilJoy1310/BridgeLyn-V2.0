from django.contrib import admin

from .models import ProfileView


@admin.register(ProfileView)
class ProfileViewAdmin(admin.ModelAdmin):
    list_display = ("viewer", "viewed_user", "viewed_on", "created_at")
    search_fields = ("viewer__email", "viewed_user__email")
