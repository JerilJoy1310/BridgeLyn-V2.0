from django.contrib import admin

from .models import Initiative, InitiativeInterest


@admin.register(Initiative)
class InitiativeAdmin(admin.ModelAdmin):
    list_display = ("title", "owner", "kind", "status", "interest_count", "created_at")
    list_filter = ("kind", "status")
    search_fields = ("title", "owner__email")


@admin.register(InitiativeInterest)
class InitiativeInterestAdmin(admin.ModelAdmin):
    list_display = ("initiative", "user", "created_at")
