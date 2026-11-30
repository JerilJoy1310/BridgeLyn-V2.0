"""Super Admin endpoints — invite, mentor verification queue, audit log."""
from django.db import transaction
from django.utils import timezone
from rest_framework import generics, status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.models import SuperAdminInvite
from apps.accounts.permissions import IsSuperAdmin
from apps.mentors.models import ApplicationStatus, MentorApplication, MentorProfile

from .models import AdminAuditLog
from .serializers import (
    MentorApplicationSerializer,
    MentorReviewDecisionSerializer,
    SuperAdminAcceptInviteSerializer,
    SuperAdminInviteRequestSerializer,
)


def _audit(actor, action: str, target_type: str = "", target_id: str = "", **metadata) -> None:
    AdminAuditLog.objects.create(
        actor=actor,
        action=action,
        target_type=target_type,
        target_id=str(target_id) if target_id else "",
        metadata=metadata,
    )


# ---------- Super Admin invites ----------------------------------------------
class IssueInviteView(APIView):
    """POST /api/admin/invites — existing super admin issues an invite."""

    permission_classes = (IsSuperAdmin,)

    def post(self, request, *args, **kwargs):
        serializer = SuperAdminInviteRequestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        invite = SuperAdminInvite.issue(
            email=serializer.validated_data["email"],
            invited_by=request.user,
        )
        _audit(
            request.user,
            "super_admin.invite_issued",
            target_type="SuperAdminInvite",
            target_id=invite.id,
            invited_email=invite.email,
        )
        return Response(
            {"invite_token": invite.token, "email": invite.email},
            status=status.HTTP_201_CREATED,
        )


class AcceptInviteView(APIView):
    """POST /api/admin/invites/accept — public endpoint to accept a token."""

    permission_classes = (AllowAny,)

    def post(self, request, *args, **kwargs):
        serializer = SuperAdminAcceptInviteSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        user = serializer.save()
        _audit(user, "super_admin.invite_accepted")
        return Response(
            {"detail": "Super admin created. Please set up 2FA on first login."},
            status=status.HTTP_201_CREATED,
        )


# ---------- Mentor verification queue ----------------------------------------
class MentorVerificationQueueView(generics.ListAPIView):
    """GET /api/admin/mentors/queue — pending mentor applications."""

    serializer_class = MentorApplicationSerializer
    permission_classes = (IsSuperAdmin,)

    def get_queryset(self):
        return MentorApplication.objects.filter(
            status__in=(ApplicationStatus.PENDING, ApplicationStatus.UNDER_REVIEW),
        ).select_related("user")


class MentorReviewView(APIView):
    """POST /api/admin/mentors/{id}/decision — approve or reject."""

    permission_classes = (IsSuperAdmin,)

    @transaction.atomic
    def post(self, request, application_id: str, *args, **kwargs):
        try:
            application = MentorApplication.objects.select_related("user").get(id=application_id)
        except MentorApplication.DoesNotExist:
            return Response(
                {"detail": "Application not found."},
                status=status.HTTP_404_NOT_FOUND,
            )

        serializer = MentorReviewDecisionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        decision = serializer.validated_data["decision"]
        notes = serializer.validated_data.get("notes", "")
        now = timezone.now()

        if decision == MentorReviewDecisionSerializer.APPROVE:
            application.status = ApplicationStatus.APPROVED
            MentorProfile.objects.update_or_create(
                user=application.user,
                defaults={
                    "primary_domain": application.primary_domain,
                    "secondary_domains": application.secondary_domains,
                    "years_of_experience": application.years_of_experience,
                    "linkedin_url": application.linkedin_url,
                    "bio": application.bio,
                    "is_verified": True,
                    "verified_at": now,
                },
            )
        else:
            application.status = ApplicationStatus.REJECTED

        application.reviewer = request.user
        application.review_notes = notes
        application.reviewed_at = now
        application.save(
            update_fields=("status", "reviewer", "review_notes", "reviewed_at", "updated_at")
        )

        _audit(
            request.user,
            f"mentor.{decision}",
            target_type="MentorApplication",
            target_id=application.id,
            notes=notes,
        )

        return Response(
            MentorApplicationSerializer(application).data,
            status=status.HTTP_200_OK,
        )
