"""User model with role-based routing for Bridgelyn."""
from __future__ import annotations

import secrets
import uuid
from datetime import timedelta

from django.contrib.auth.models import AbstractBaseUser, BaseUserManager, PermissionsMixin
from django.db import models
from django.utils import timezone

from .languages import DEFAULT_LANGUAGE, LANGUAGE_CHOICES


class UserRole(models.TextChoices):
    STUDENT = "student", "Student"
    MENTOR = "mentor", "Mentor"
    RECRUITER = "recruiter", "Recruiter"
    SUPER_ADMIN = "super_admin", "Super Admin"


class UserManager(BaseUserManager):
    """Custom manager — email is the login identifier."""

    use_in_migrations = True

    def _create_user(self, email: str, password: str | None, **extra_fields):
        if not email:
            raise ValueError("Email is required")
        email = self.normalize_email(email)
        user = self.model(email=email, **extra_fields)
        user.set_password(password)
        user.save(using=self._db)
        return user

    def create_user(self, email: str, password: str | None = None, **extra_fields):
        extra_fields.setdefault("is_staff", False)
        extra_fields.setdefault("is_superuser", False)
        return self._create_user(email, password, **extra_fields)

    def create_superuser(self, email: str, password: str | None = None, **extra_fields):
        extra_fields.setdefault("is_staff", True)
        extra_fields.setdefault("is_superuser", True)
        extra_fields.setdefault("role", UserRole.SUPER_ADMIN)
        extra_fields.setdefault("email_verified", True)
        if extra_fields.get("is_staff") is not True:
            raise ValueError("Superuser must have is_staff=True.")
        if extra_fields.get("is_superuser") is not True:
            raise ValueError("Superuser must have is_superuser=True.")
        return self._create_user(email, password, **extra_fields)


class User(AbstractBaseUser, PermissionsMixin):
    """
    Bridgelyn user.

    Email is the unique identifier. The `role` field drives which dashboard
    and permissions the user sees post-login.
    """

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    email = models.EmailField(unique=True, db_index=True)
    full_name = models.CharField(max_length=150, blank=True)
    role = models.CharField(
        max_length=20,
        choices=UserRole.choices,
        default=UserRole.STUDENT,
        db_index=True,
    )

    # The language the app and Jo use for this person (ADR-029).
    language = models.CharField(
        max_length=8, choices=LANGUAGE_CHOICES, default=DEFAULT_LANGUAGE
    )

    # Status flags
    is_active = models.BooleanField(default=True)
    is_staff = models.BooleanField(default=False)
    email_verified = models.BooleanField(default=False)

    # Timestamps
    date_joined = models.DateTimeField(default=timezone.now)
    last_login = models.DateTimeField(null=True, blank=True)

    objects = UserManager()

    USERNAME_FIELD = "email"
    REQUIRED_FIELDS: list[str] = []

    class Meta:
        db_table = "accounts_user"
        ordering = ("-date_joined",)
        indexes = [
            models.Index(fields=["role", "is_active"]),
        ]

    def __str__(self) -> str:
        return f"{self.email} ({self.role})"

    def get_full_name(self) -> str:
        """Display name — the set full name, falling back to the email."""
        return self.full_name or self.email

    def get_short_name(self) -> str:
        """First token of the full name, or the email if unset."""
        return self.full_name.split(" ")[0] if self.full_name else self.email

    @property
    def is_student(self) -> bool:
        return self.role == UserRole.STUDENT

    @property
    def is_mentor(self) -> bool:
        return self.role == UserRole.MENTOR

    @property
    def is_recruiter(self) -> bool:
        return self.role == UserRole.RECRUITER

    @property
    def is_super_admin(self) -> bool:
        return self.role == UserRole.SUPER_ADMIN


class EmailVerificationToken(models.Model):
    """
    One-time token sent to a user's email to verify ownership.
    Tokens expire after 24 hours.
    """

    TOKEN_BYTES = 32
    EXPIRY_HOURS = 24

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="verification_tokens",
    )
    token = models.CharField(max_length=128, unique=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    consumed_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        db_table = "accounts_email_verification"
        indexes = [
            models.Index(fields=["user", "consumed_at"]),
        ]

    @classmethod
    def issue(cls, user: User) -> "EmailVerificationToken":
        return cls.objects.create(
            user=user,
            token=secrets.token_urlsafe(cls.TOKEN_BYTES),
        )

    @property
    def is_expired(self) -> bool:
        return timezone.now() > self.created_at + timedelta(hours=self.EXPIRY_HOURS)

    @property
    def is_consumed(self) -> bool:
        return self.consumed_at is not None

    def consume(self) -> None:
        if self.is_consumed:
            raise ValueError("Token already consumed")
        if self.is_expired:
            raise ValueError("Token expired")
        self.consumed_at = timezone.now()
        self.save(update_fields=["consumed_at"])
        self.user.email_verified = True
        self.user.save(update_fields=["email_verified"])


class SuperAdminInvite(models.Model):
    """Invite-only Super Admin registration tokens issued by existing admins."""

    TOKEN_BYTES = 32
    EXPIRY_DAYS = 7

    email = models.EmailField(db_index=True)
    invited_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="admin_invites_sent",
    )
    token = models.CharField(max_length=128, unique=True, db_index=True)
    created_at = models.DateTimeField(auto_now_add=True)
    accepted_at = models.DateTimeField(null=True, blank=True)
    accepted_by = models.ForeignKey(
        User,
        on_delete=models.SET_NULL,
        null=True,
        blank=True,
        related_name="admin_invites_accepted",
    )

    class Meta:
        db_table = "accounts_super_admin_invite"

    @classmethod
    def issue(cls, email: str, invited_by: User | None = None) -> "SuperAdminInvite":
        return cls.objects.create(
            email=email.lower(),
            invited_by=invited_by,
            token=secrets.token_urlsafe(cls.TOKEN_BYTES),
        )

    @property
    def is_expired(self) -> bool:
        return timezone.now() > self.created_at + timedelta(days=self.EXPIRY_DAYS)

    @property
    def is_accepted(self) -> bool:
        return self.accepted_at is not None


class SocialIdentity(models.Model):
    """A user's link to an external auth provider (Google, LinkedIn, ...)."""

    PROVIDER_CHOICES = (
        ("google", "Google"),
        ("linkedin", "LinkedIn"),
    )

    user = models.ForeignKey(
        User,
        on_delete=models.CASCADE,
        related_name="social_identities",
    )
    provider = models.CharField(max_length=20, choices=PROVIDER_CHOICES, db_index=True)
    provider_user_id = models.CharField(max_length=200, db_index=True)
    avatar_url = models.URLField(blank=True)
    created_at = models.DateTimeField(auto_now_add=True)
    last_used_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "accounts_social_identity"
        constraints = [
            models.UniqueConstraint(
                fields=["provider", "provider_user_id"],
                name="unique_provider_subject",
            ),
        ]

    def __str__(self) -> str:
        return f"SocialIdentity<{self.user.email} via {self.provider}>"
