from django.urls import path

from .views import OnboardingView, StudentDashboardView, StudentProfileView

app_name = "students"

urlpatterns = [
    path("me/profile/", StudentProfileView.as_view(), name="profile"),
    path("onboarding/", OnboardingView.as_view(), name="onboarding"),
    path("dashboard/", StudentDashboardView.as_view(), name="dashboard"),
]
