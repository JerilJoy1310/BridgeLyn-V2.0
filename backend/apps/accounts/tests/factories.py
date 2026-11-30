"""Factory Boy factories for the accounts app."""
from __future__ import annotations

import factory
from django.contrib.auth import get_user_model
from django.contrib.auth.hashers import make_password

from apps.accounts.models import UserRole

User = get_user_model()

DEFAULT_TEST_PASSWORD = "test-password-2026"


class UserFactory(factory.django.DjangoModelFactory):
    class Meta:
        model = User
        django_get_or_create = ("email",)

    email = factory.Sequence(lambda n: f"user{n}@example.com")
    full_name = factory.Faker("name")
    role = UserRole.STUDENT
    email_verified = True
    password = factory.LazyFunction(lambda: make_password(DEFAULT_TEST_PASSWORD))


class StudentUserFactory(UserFactory):
    role = UserRole.STUDENT


class MentorUserFactory(UserFactory):
    role = UserRole.MENTOR


class RecruiterUserFactory(UserFactory):
    role = UserRole.RECRUITER


class SuperAdminUserFactory(UserFactory):
    role = UserRole.SUPER_ADMIN
    is_staff = True
