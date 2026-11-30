"""Mentor endpoints — application + profile."""
from django.db import transaction
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.accounts.models import UserRole
from apps.accounts.permissions import IsMentor

from .models import ApplicationStatus, MentorApplication, MentorProfile
from .serializers import (
    MentorApplicationCreateSerializer,
    MentorApplicationSerializer,
    MentorProfileSerializer,
)


class MentorApplyView(generics.CreateAPIView):
    """POST /api/mentors/apply — authenticated user submits a mentor application."""

    serializer_class = MentorApplicationCreateSerializer
    permission_classes = (IsAuthenticated,)

    @transaction.atomic
    def create(self, request, *args, **kwargs):
        if MentorApplication.objects.filter(user=request.user).exists():
            return Response(
                {"detail": "You have already submitted an application."},
                status=status.HTTP_409_CONFLICT,
            )
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        application = serializer.save(user=request.user, status=ApplicationStatus.PENDING)
        # Switch user role to mentor on application — verified flag stays False until approval.
        request.user.role = UserRole.MENTOR
        request.user.save(update_fields=["role"])
        return Response(
            MentorApplicationSerializer(application).data,
            status=status.HTTP_201_CREATED,
        )


class MentorApplicationStatusView(generics.RetrieveAPIView):
    """GET /api/mentors/application/status — applicant checks their queue status."""

    serializer_class = MentorApplicationSerializer
    permission_classes = (IsAuthenticated,)

    def get_object(self):
        return MentorApplication.objects.get(user=self.request.user)

    def handle_exception(self, exc):
        from django.core.exceptions import ObjectDoesNotExist

        if isinstance(exc, ObjectDoesNotExist):
            return Response(
                {"detail": "No application found."},
                status=status.HTTP_404_NOT_FOUND,
            )
        return super().handle_exception(exc)


class MentorProfileView(generics.RetrieveUpdateAPIView):
    """GET/PUT/PATCH /api/mentors/me/profile — for approved mentors only."""

    serializer_class = MentorProfileSerializer
    permission_classes = (IsMentor,)

    def get_object(self) -> MentorProfile:
        return MentorProfile.objects.get(user=self.request.user)

    def handle_exception(self, exc):
        from django.core.exceptions import ObjectDoesNotExist

        if isinstance(exc, ObjectDoesNotExist):
            return Response(
                {"detail": "Mentor profile not active. Awaiting verification."},
                status=status.HTTP_404_NOT_FOUND,
            )
        return super().handle_exception(exc)
