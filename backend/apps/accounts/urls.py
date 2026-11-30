"""Auth URL routes — POST /api/auth/{action}/."""
from django.urls import path

from .views import (
    ChangePasswordView,
    GoogleAuthView,
    LinkedInAuthView,
    LoginView,
    LogoutView,
    MeView,
    StudentRegisterView,
    TokenRefreshNamedView,
    TwoFactorSetupConfirmView,
    TwoFactorSetupView,
    TwoFactorVerifyView,
    VerifyEmailView,
)

app_name = "accounts"

urlpatterns = [
    path("register/student/", StudentRegisterView.as_view(), name="register-student"),
    path("login/", LoginView.as_view(), name="login"),
    path("refresh/", TokenRefreshNamedView.as_view(), name="refresh"),
    path("logout/", LogoutView.as_view(), name="logout"),
    path("verify-email/", VerifyEmailView.as_view(), name="verify-email"),
    path("change-password/", ChangePasswordView.as_view(), name="change-password"),
    path("me/", MeView.as_view(), name="me"),
    path("google/", GoogleAuthView.as_view(), name="google"),
    path("linkedin/", LinkedInAuthView.as_view(), name="linkedin"),
    path("2fa/verify/", TwoFactorVerifyView.as_view(), name="2fa-verify"),
    path("2fa/setup/", TwoFactorSetupView.as_view(), name="2fa-setup"),
    path("2fa/setup/confirm/", TwoFactorSetupConfirmView.as_view(), name="2fa-setup-confirm"),
]
