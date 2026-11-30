"""Student endpoints — profile + onboarding."""
from django.utils import timezone
from rest_framework import generics, status
from rest_framework.response import Response

from apps.accounts.permissions import IsStudent

from .models import StudentProfile
from .serializers import OnboardingSubmitSerializer, StudentProfileSerializer


class StudentProfileView(generics.RetrieveUpdateAPIView):
    """GET/PUT/PATCH /api/students/me/profile."""

    serializer_class = StudentProfileSerializer
    permission_classes = (IsStudent,)

    def get_object(self) -> StudentProfile:
        profile, _ = StudentProfile.objects.get_or_create(user=self.request.user)
        return profile


class OnboardingView(generics.GenericAPIView):
    """POST /api/students/onboarding — submit the onboarding wizard."""

    serializer_class = OnboardingSubmitSerializer
    permission_classes = (IsStudent,)

    def post(self, request, *args, **kwargs):
        profile, _ = StudentProfile.objects.get_or_create(user=request.user)
        serializer = self.get_serializer(profile, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)
        serializer.save(
            onboarding_completed=True,
            onboarding_completed_at=timezone.now(),
        )
        return Response(
            StudentProfileSerializer(profile).data,
            status=status.HTTP_200_OK,
        )


class StudentDashboardView(generics.GenericAPIView):
    """GET /api/students/dashboard — aggregated dashboard payload."""

    permission_classes = (IsStudent,)

    def get(self, request, *args, **kwargs):
        profile, _ = StudentProfile.objects.get_or_create(user=request.user)
        return Response(
            {
                "profile": StudentProfileSerializer(profile).data,
                "xp": profile.xp,
                "reputation_score": profile.reputation_score,
                "onboarding_completed": profile.onboarding_completed,
            }
        )
