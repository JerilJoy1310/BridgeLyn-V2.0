from django.urls import path

from .views import (
    SupportQueueView,
    TicketDetailView,
    TicketListCreateView,
    TicketReplyView,
    TicketStatusView,
)

app_name = "support"

urlpatterns = [
    path("tickets/", TicketListCreateView.as_view(), name="tickets"),
    path("admin/queue/", SupportQueueView.as_view(), name="admin-queue"),
    path("tickets/<uuid:id>/", TicketDetailView.as_view(), name="ticket-detail"),
    path("tickets/<uuid:id>/messages/", TicketReplyView.as_view(), name="ticket-reply"),
    path("tickets/<uuid:id>/status/", TicketStatusView.as_view(), name="ticket-status"),
]
