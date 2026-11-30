from django.urls import path

from .views import RecruiterProfileView, RecruiterRegisterView

app_name = "recruiters"

urlpatterns = [
    path("register/", RecruiterRegisterView.as_view(), name="register"),
    path("me/profile/", RecruiterProfileView.as_view(), name="profile"),
]
