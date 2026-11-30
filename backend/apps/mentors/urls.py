from django.urls import path

from .views import MentorApplicationStatusView, MentorApplyView, MentorProfileView

app_name = "mentors"

urlpatterns = [
    path("apply/", MentorApplyView.as_view(), name="apply"),
    path("application/status/", MentorApplicationStatusView.as_view(), name="application-status"),
    path("me/profile/", MentorProfileView.as_view(), name="profile"),
]
