from django.urls import path

from .views import (
    BadgesView,
    DecideView,
    MyVerificationsView,
    RequestVerificationView,
    VerificationQueueView,
)

app_name = "verification"

urlpatterns = [
    path("requests/", MyVerificationsView.as_view(), name="requests"),
    path("requests/new/", RequestVerificationView.as_view(), name="request-new"),
    path("badges/", BadgesView.as_view(), name="badges"),
    path("admin/queue/", VerificationQueueView.as_view(), name="admin-queue"),
    path("admin/<uuid:id>/decide/", DecideView.as_view(), name="admin-decide"),
]
