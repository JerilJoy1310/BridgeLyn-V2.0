"""Role-based DRF permissions."""
from __future__ import annotations

from rest_framework.permissions import BasePermission

from .models import UserRole


class _RolePermission(BasePermission):
    """Base for role gating — subclasses override `role`."""

    role: str = ""
    message = "You do not have permission to access this resource."

    def has_permission(self, request, view) -> bool:
        user = request.user
        return bool(
            user
            and user.is_authenticated
            and getattr(user, "role", None) == self.role
        )


class IsStudent(_RolePermission):
    role = UserRole.STUDENT
    message = "Student role required."


class IsMentor(_RolePermission):
    role = UserRole.MENTOR
    message = "Mentor role required."


class IsRecruiter(_RolePermission):
    role = UserRole.RECRUITER
    message = "Recruiter role required."


class IsSuperAdmin(_RolePermission):
    role = UserRole.SUPER_ADMIN
    message = "Super Admin role required."


class IsVerifiedEmail(BasePermission):
    """Require email verification — applied alongside role permissions."""

    message = "Email must be verified before this action."

    def has_permission(self, request, view) -> bool:
        user = request.user
        return bool(user and user.is_authenticated and user.email_verified)
