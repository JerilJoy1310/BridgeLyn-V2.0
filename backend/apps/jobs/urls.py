from django.urls import path

from .views import (
    ApplicationStatusView,
    ApplyView,
    JobApplicantsView,
    JobDetailView,
    JobListCreateView,
    MyApplicationsView,
    MyJobsView,
    ScreenApplicationView,
)

app_name = "jobs"

urlpatterns = [
    path("", JobListCreateView.as_view(), name="jobs"),
    # Specific routes before the <id> catch-all.
    path("mine/", MyJobsView.as_view(), name="mine"),
    path("my-applications/", MyApplicationsView.as_view(), name="my-applications"),
    path(
        "applications/<uuid:id>/status/",
        ApplicationStatusView.as_view(),
        name="application-status",
    ),
    path(
        "applications/<uuid:id>/screen/",
        ScreenApplicationView.as_view(),
        name="application-screen",
    ),
    path("<uuid:id>/", JobDetailView.as_view(), name="detail"),
    path("<uuid:id>/apply/", ApplyView.as_view(), name="apply"),
    path("<uuid:id>/applications/", JobApplicantsView.as_view(), name="applicants"),
]
