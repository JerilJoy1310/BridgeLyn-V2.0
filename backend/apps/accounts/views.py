"""Auth endpoints used across all personas."""
from __future__ import annotations

from django.contrib.auth import get_user_model
from django.core.mail import send_mail
from django.db import transaction
from django.utils import timezone
from django.utils.decorators import method_decorator
from django_ratelimit.decorators import ratelimit
from rest_framework import generics, status
from rest_framework.permissions import AllowAny, IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.views import TokenObtainPairView, TokenRefreshView


# 5 attempts per minute per IP on every unauth-credential-handling endpoint.
_rate_limit_login = method_decorator(
    ratelimit(key="ip", rate="5/m", method="POST", block=True),
    name="post",
)

from config.settings.base import FRONTEND_BASE_URL

from .audit import write_audit
from .authentication import (
    ACCESS_COOKIE_NAME,
    REFRESH_COOKIE_NAME,
    clear_jwt_cookies,
    set_jwt_cookies,
)
from .models import EmailVerificationToken, SocialIdentity, UserRole
from .oauth import (
    OAuthError,
    OAuthIdentity,
    exchange_linkedin_code,
    verify_google_id_token,
)
from .serializers import (
    BridgelynTokenObtainPairSerializer,
    EmailVerificationSerializer,
    GoogleAuthSerializer,
    LinkedInAuthSerializer,
    MeUpdateSerializer,
    PasswordChangeSerializer,
    StudentRegistrationSerializer,
    UserSerializer,
)

User = get_user_model()


def _send_verification_email(user, token: EmailVerificationToken) -> None:
    verify_url = f"{FRONTEND_BASE_URL}/verify-email?token={token.token}"
    send_mail(
        subject="Verify your Bridgelyn email",
        message=(
            f"Welcome to Bridgelyn.\n\n"
            f"Click to verify your email: {verify_url}\n\n"
            f"If you did not sign up, ignore this email."
        ),
        from_email=None,
        recipient_list=[user.email],
        fail_silently=False,
    )


@_rate_limit_login
class StudentRegisterView(generics.CreateAPIView):
    """POST /api/auth/register/student — create a student account."""

    serializer_class = StudentRegistrationSerializer
    permission_classes = (AllowAny,)

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        token = EmailVerificationToken.issue(user)
        _send_verification_email(user, token)
        return Response(
            {
                "user": UserSerializer(user).data,
                "detail": "Account created. Check your email to verify.",
            },
            status=status.HTTP_201_CREATED,
        )


# One identity, four doors. Each role signs in through its own portal; super
# admins can ONLY use the admin portal, so admin sign-in always goes through
# password + 2FA (never a public page, never social login).
PORTAL_FOR_ROLE: dict[str, str] = {
    UserRole.STUDENT: "student",
    UserRole.MENTOR: "mentor",
    UserRole.RECRUITER: "recruiter",
    UserRole.SUPER_ADMIN: "admin",
}
PORTALS = frozenset(PORTAL_FOR_ROLE.values())


def wrong_portal_response(expected: str) -> Response:
    """403 telling the account owner which door to use (credentials were valid)."""
    article = "an" if expected[0] in "aeiou" else "a"
    return Response(
        {
            "detail": f"This is {article} {expected} account. Sign in through the {expected} sign-in.",
            "code": "wrong_portal",
            "portal": expected,
        },
        status=status.HTTP_403_FORBIDDEN,
    )


@_rate_limit_login
class LoginView(TokenObtainPairView):
    """POST /api/auth/login — email + password (+ optional `portal`) → JWT cookies + JSON tokens.

    `portal` is one of student | mentor | recruiter | admin. When given, the
    account's role must match it (403 `wrong_portal` otherwise). Super admins
    must always send `portal=admin`.
    """

    serializer_class = BridgelynTokenObtainPairSerializer
    permission_classes = (AllowAny,)

    def post(self, request, *args, **kwargs):
        from rest_framework.exceptions import APIException

        portal = request.data.get("portal") or None
        if portal is not None and portal not in PORTALS:
            return Response({"portal": ["Unknown portal."]}, status=status.HTTP_400_BAD_REQUEST)

        # Bad credentials make the SimpleJWT serializer raise (not return a
        # non-200 response), so catch it to record the failure before re-raising.
        try:
            response = super().post(request, *args, **kwargs)
        except APIException as exc:
            write_audit(
                actor_email=request.data.get("email"),
                action="login.failure",
                metadata={"status": exc.status_code},
            )
            raise

        if response.status_code != 200:
            write_audit(
                actor_email=request.data.get("email"),
                action="login.failure",
                metadata={"status": response.status_code},
            )
            return response

        from .twofa import (
            issue_challenge,
            user_has_confirmed_device,
            user_requires_2fa,
        )

        user_data = response.data.get("user") or {}
        user = User.objects.filter(email=user_data.get("email")).first()
        if user is None:
            return response

        expected = PORTAL_FOR_ROLE.get(user.role)
        if expected and ((portal and portal != expected) or (expected == "admin" and portal != "admin")):
            # Tokens minted by the serializer are discarded with the response.
            write_audit(actor=user, action="login.wrong_portal", metadata={"portal": portal, "expected": expected})
            return wrong_portal_response(expected)

        if user_requires_2fa(user) and user_has_confirmed_device(user):
            challenge = issue_challenge(user)
            write_audit(actor=user, action="login.2fa_required")
            return Response(
                {
                    "detail": "Two-factor authentication required.",
                    "challenge": challenge,
                    "step": "totp",
                },
                status=status.HTTP_202_ACCEPTED,
            )

        access = response.data.get("access")
        refresh = response.data.get("refresh")
        set_jwt_cookies(response, access=access, refresh=refresh)
        write_audit(
            actor=user,
            action="login.success",
            metadata={"role": user_data.get("role")},
        )
        if user_requires_2fa(user) and not user_has_confirmed_device(user):
            response.data["must_setup_2fa"] = True
        return response


class TokenRefreshNamedView(TokenRefreshView):
    """POST /api/auth/refresh — rotate refresh token (reads from cookie or body)."""

    permission_classes = (AllowAny,)

    def post(self, request, *args, **kwargs):
        # Accept refresh from cookie OR body — supports SPA and non-browser clients.
        if not request.data.get("refresh"):
            cookie_refresh = request.COOKIES.get(REFRESH_COOKIE_NAME)
            if cookie_refresh:
                request.data["refresh"] = cookie_refresh
        response = super().post(request, *args, **kwargs)
        if response.status_code == 200:
            set_jwt_cookies(
                response,
                access=response.data.get("access"),
                refresh=response.data.get("refresh"),
            )
        return response


@_rate_limit_login
class VerifyEmailView(APIView):
    """POST /api/auth/verify-email — consume a verification token."""

    permission_classes = (AllowAny,)

    def post(self, request, *args, **kwargs):
        serializer = EmailVerificationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            token = EmailVerificationToken.objects.select_related("user").get(
                token=serializer.validated_data["token"],
            )
        except EmailVerificationToken.DoesNotExist:
            return Response(
                {"detail": "Invalid token."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        try:
            token.consume()
        except ValueError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        return Response({"detail": "Email verified."}, status=status.HTTP_200_OK)


class MeView(generics.RetrieveAPIView):
    """GET /api/auth/me — current user profile (any role).

    PATCH changes only the person's name and language (ADR-029).
    """

    serializer_class = UserSerializer
    permission_classes = (IsAuthenticated,)

    def get_object(self):
        return self.request.user

    def patch(self, request, *args, **kwargs):
        serializer = MeUpdateSerializer(request.user, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save()
        return Response(UserSerializer(request.user).data)


class LogoutView(APIView):
    """POST /api/auth/logout — blacklist refresh + clear cookies."""

    permission_classes = (IsAuthenticated,)

    def post(self, request, *args, **kwargs):
        from rest_framework_simplejwt.tokens import RefreshToken

        # Read from body OR cookie — SPA users won't send a body
        refresh = request.data.get("refresh") or request.COOKIES.get(REFRESH_COOKIE_NAME)
        if refresh:
            try:
                RefreshToken(refresh).blacklist()
            except Exception:
                pass  # Token already invalid — still clear cookies
        write_audit(actor=request.user, action="logout")
        response = Response(status=status.HTTP_204_NO_CONTENT)
        clear_jwt_cookies(response)
        return response


class ChangePasswordView(APIView):
    """POST /api/auth/change-password — authenticated password change."""

    permission_classes = (IsAuthenticated,)

    def post(self, request, *args, **kwargs):
        serializer = PasswordChangeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = request.user
        if not user.check_password(serializer.validated_data["current_password"]):
            return Response(
                {"detail": "Current password is incorrect."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        user.set_password(serializer.validated_data["new_password"])
        user.last_login = timezone.now()
        user.save(update_fields=["password", "last_login"])
        write_audit(actor=user, action="password.change")
        return Response({"detail": "Password updated."}, status=status.HTTP_200_OK)


# ===========================================================================
# Social OAuth
# ===========================================================================


def _issue_tokens_for(user) -> dict:
    """Mint an access/refresh pair for `user` and embed the user payload."""
    from rest_framework_simplejwt.tokens import RefreshToken

    refresh = BridgelynTokenObtainPairSerializer.get_token(user)
    return {
        "refresh": str(refresh),
        "access": str(refresh.access_token),
        "user": UserSerializer(user).data,
    }


class SocialLoginRefused(Exception):
    """Social sign-in is not allowed for this account (see `response`)."""

    def __init__(self, response: Response):
        super().__init__(response.data.get("detail"))
        self.response = response


def _refuse_admin(user: User) -> None:
    if user.role == UserRole.SUPER_ADMIN:
        raise SocialLoginRefused(wrong_portal_response("admin"))


@transaction.atomic
def _link_or_create_user(
    identity: OAuthIdentity,
    *,
    desired_role: str,
) -> tuple[User, bool]:
    """
    Resolve an OAuth identity to a User. Returns (user, created).

    Resolution order:
    1. Existing SocialIdentity for this provider + provider_user_id
    2. Existing User with the same email (link the social identity, keep role)
    3. Create a fresh User with the requested role
    """
    try:
        link = SocialIdentity.objects.select_related("user").get(
            provider=identity.provider,
            provider_user_id=identity.provider_user_id,
        )
        _refuse_admin(link.user)
        link.avatar_url = identity.avatar_url
        link.save(update_fields=["avatar_url", "last_used_at"])
        return link.user, False
    except SocialIdentity.DoesNotExist:
        pass

    existing = User.objects.filter(email=identity.email).first()
    if existing is not None:
        _refuse_admin(existing)
        # Only attach a provider to an existing account when the provider has
        # verified the email — otherwise anyone could claim the account.
        if not identity.email_verified:
            raise SocialLoginRefused(
                Response(
                    {
                        "detail": "An account with this email already exists. Sign in with your password.",
                        "code": "email_unverified",
                    },
                    status=status.HTTP_409_CONFLICT,
                )
            )
        SocialIdentity.objects.create(
            user=existing,
            provider=identity.provider,
            provider_user_id=identity.provider_user_id,
            avatar_url=identity.avatar_url,
        )
        # If the provider says the email is verified, mark it so on our side.
        if identity.email_verified and not existing.email_verified:
            existing.email_verified = True
            existing.save(update_fields=["email_verified"])
        return existing, False

    # Brand-new account.
    user = User.objects.create_user(
        email=identity.email,
        password=None,  # unusable password — user must log in via this provider
        full_name=identity.full_name,
        role=desired_role,
    )
    if identity.email_verified:
        user.email_verified = True
        user.save(update_fields=["email_verified"])
    SocialIdentity.objects.create(
        user=user,
        provider=identity.provider,
        provider_user_id=identity.provider_user_id,
        avatar_url=identity.avatar_url,
    )
    return user, True


@_rate_limit_login
class GoogleAuthView(APIView):
    """POST /api/auth/google — exchange a Google ID token for our JWT pair."""

    permission_classes = (AllowAny,)

    def post(self, request, *args, **kwargs):
        serializer = GoogleAuthSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            identity = verify_google_id_token(serializer.validated_data["id_token"])
        except OAuthError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user, created = _link_or_create_user(
                identity,
                desired_role=serializer.validated_data.get("role", UserRole.STUDENT),
            )
        except SocialLoginRefused as refused:
            write_audit(actor_email=identity.email, action="oauth.refused", metadata={"provider": identity.provider})
            return refused.response
        payload = _issue_tokens_for(user)
        payload["created"] = created
        response = Response(payload, status=status.HTTP_200_OK)
        set_jwt_cookies(response, access=payload["access"], refresh=payload["refresh"])
        write_audit(
            actor=user,
            action="oauth.google.success",
            metadata={"created": created},
        )
        return response


@_rate_limit_login
class LinkedInAuthView(APIView):
    """POST /api/auth/linkedin — exchange a LinkedIn auth code for our JWT pair."""

    permission_classes = (AllowAny,)

    def post(self, request, *args, **kwargs):
        serializer = LinkedInAuthSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            identity = exchange_linkedin_code(
                code=serializer.validated_data["code"],
                redirect_uri=serializer.validated_data["redirect_uri"],
            )
        except OAuthError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)

        try:
            user, created = _link_or_create_user(
                identity,
                desired_role=serializer.validated_data.get("role", UserRole.STUDENT),
            )
        except SocialLoginRefused as refused:
            write_audit(actor_email=identity.email, action="oauth.refused", metadata={"provider": identity.provider})
            return refused.response
        payload = _issue_tokens_for(user)
        payload["created"] = created
        response = Response(payload, status=status.HTTP_200_OK)
        set_jwt_cookies(response, access=payload["access"], refresh=payload["refresh"])
        write_audit(
            actor=user,
            action="oauth.linkedin.success",
            metadata={"created": created},
        )
        return response


# ===========================================================================
# Two-factor authentication (super admin)
# ===========================================================================


class TwoFactorVerifyView(APIView):
    """
    POST /api/auth/2fa/verify — complete a super-admin login.

    Body: { challenge, otp }
    On success: 200 + access/refresh cookies + JSON tokens (same shape as /login).
    """

    permission_classes = (AllowAny,)

    def post(self, request, *args, **kwargs):
        from .twofa import consume_challenge, issue_token_pair, verify_totp

        challenge = request.data.get("challenge")
        otp = request.data.get("otp")
        if not challenge or not otp:
            return Response(
                {"detail": "challenge + otp required."},
                status=status.HTTP_400_BAD_REQUEST,
            )

        user_id = consume_challenge(challenge)
        if user_id is None:
            return Response(
                {"detail": "Invalid or expired challenge."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        user = User.objects.filter(id=user_id).first()
        if user is None:
            return Response(
                {"detail": "Invalid challenge."}, status=status.HTTP_400_BAD_REQUEST
            )

        if not verify_totp(user, otp):
            write_audit(actor=user, action="login.2fa_failure")
            return Response(
                {"detail": "Invalid OTP."}, status=status.HTTP_400_BAD_REQUEST
            )

        tokens = issue_token_pair(user)
        payload = {
            "user": UserSerializer(user).data,
            **tokens,
        }
        response = Response(payload, status=status.HTTP_200_OK)
        set_jwt_cookies(response, access=tokens["access"], refresh=tokens["refresh"])
        write_audit(actor=user, action="login.2fa_success")
        return response


class TwoFactorSetupView(APIView):
    """
    POST /api/auth/2fa/setup — start enrollment.
    Returns a TOTP provisioning URI (QR-encodable on the frontend).
    """

    permission_classes = (IsAuthenticated,)

    def post(self, request, *args, **kwargs):
        from .twofa import create_unconfirmed_device, user_requires_2fa

        if not user_requires_2fa(request.user):
            return Response(
                {"detail": "2FA is only required for super admins."},
                status=status.HTTP_400_BAD_REQUEST,
            )
        device = create_unconfirmed_device(request.user)
        return Response(
            {
                "device_id": device.id,
                "config_url": device.config_url,
                "detail": "Scan the QR (config_url) in your authenticator app and POST the OTP to /api/auth/2fa/setup/confirm.",
            },
            status=status.HTTP_200_OK,
        )


class TwoFactorSetupConfirmView(APIView):
    """POST /api/auth/2fa/setup/confirm — promote the unconfirmed device."""

    permission_classes = (IsAuthenticated,)

    def post(self, request, *args, **kwargs):
        from .twofa import confirm_device

        otp = request.data.get("otp")
        if not otp:
            return Response(
                {"detail": "otp required."}, status=status.HTTP_400_BAD_REQUEST
            )
        if not confirm_device(request.user, otp):
            return Response(
                {"detail": "Invalid OTP."}, status=status.HTTP_400_BAD_REQUEST
            )
        return Response({"detail": "2FA enabled."}, status=status.HTTP_200_OK)
