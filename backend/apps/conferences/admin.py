from django.contrib import admin

from .models import Event, EventRegistration


@admin.register(Event)
class EventAdmin(admin.ModelAdmin):
    list_display = ("title", "host", "category", "mode", "starts_at", "registration_count")
    list_filter = ("category", "mode", "is_published")
    search_fields = ("title", "host__email")


@admin.register(EventRegistration)
class EventRegistrationAdmin(admin.ModelAdmin):
    list_display = ("event", "user", "created_at")
