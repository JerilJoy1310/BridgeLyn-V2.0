from django.contrib import admin

from .models import SupportTicket, TicketMessage


@admin.register(SupportTicket)
class SupportTicketAdmin(admin.ModelAdmin):
    list_display = ("subject", "user", "category", "priority", "status", "created_at")
    list_filter = ("category", "priority", "status")
    search_fields = ("subject", "user__email")


@admin.register(TicketMessage)
class TicketMessageAdmin(admin.ModelAdmin):
    list_display = ("ticket", "author", "from_staff", "created_at")
