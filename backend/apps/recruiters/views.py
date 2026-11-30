"""Recruiter endpoints."""
from rest_framework import generics, status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response

from apps.accounts.permissions import IsRecruiter

from .models import RecruiterProfile
from .serializers import (
    RecruiterProfileSerializer,
    RecruiterRegistrationSerializer,
)


class RecruiterRegisterView(generics.CreateAPIView):
    """POST /api/recruiters/register — full company + user create."""

    serializer_class = RecruiterRegistrationSerializer
    permission_classes = (AllowAny,)

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        return Response(
            {
                "detail": "Recruiter account created. Please verify your email and log in.",
                "email": user.email,
            },
            status=status.HTTP_201_CREATED,
        )


class RecruiterProfileView(generics.RetrieveUpdateAPIView):
    """GET/PUT/PATCH /api/recruiters/me/profile."""

    serializer_class = RecruiterProfileSerializer
    permission_classes = (IsRecruiter,)

    def get_object(self) -> RecruiterProfile:
        return RecruiterProfile.objects.select_related("company").get(user=self.request.user)
