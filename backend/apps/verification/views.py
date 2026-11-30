"""Verification API: user requests + badges, Super Admin queue + decision."""
from __future__ import annotations

from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsSuperAdmin

from . import service
from .models import VerificationRequest, VerificationStatus
from .serializers import (
    CreateVerificationSerializer,
    DecideSerializer,
    VerificationRequestSerializer,
)


class MyVerificationsView(generics.ListAPIView):
    """GET /api/verification/requests/ — the current user's requests."""

    serializer_class = VerificationRequestSerializer
    permission_classes = (IsAuthenticated,)

    def get_queryset(self):
        return VerificationRequest.objects.filter(user=self.request.user)


class RequestVerificationView(APIView):
    """POST /api/verification/requests/ — open a verification request."""

    permission_classes = (IsAuthenticated,)

    def post(self, request):
        serializer = CreateVerificationSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            req = service.request_verification(user=request.user, **serializer.validated_data)
        except service.VerificationError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_409_CONFLICT)
        return Response(VerificationRequestSerializer(req).data, status=status.HTTP_201_CREATED)


class BadgesView(APIView):
    """GET /api/verification/badges/?user=<id> — approved kinds for a user."""

    permission_classes = (IsAuthenticated,)

    def get(self, request):
        user_id = request.query_params.get("user", request.user.id)
        kinds = list(
            VerificationRequest.objects.filter(
                user_id=user_id, status=VerificationStatus.APPROVED
            )
            .values_list("kind", flat=True)
            .distinct()
        )
        return Response({"user": str(user_id), "verified": kinds})


class VerificationQueueView(generics.ListAPIView):
    """GET /api/verification/admin/queue/ — pending requests (Super Admin)."""

    serializer_class = VerificationRequestSerializer
    permission_classes = (IsSuperAdmin,)

    def get_queryset(self):
        return VerificationRequest.objects.filter(
            status=VerificationStatus.PENDING
        ).select_related("user")


class DecideView(APIView):
    """POST /api/verification/admin/<id>/decide/ — approve/reject (Super Admin)."""

    permission_classes = (IsSuperAdmin,)

    def post(self, request, id):
        req = get_object_or_404(VerificationRequest, id=id)
        serializer = DecideSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            req = service.decide(
                request=req,
                reviewer=request.user,
                approve=serializer.validated_data["approve"],
                note=serializer.validated_data["note"],
            )
        except service.VerificationError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_409_CONFLICT)
        return Response(VerificationRequestSerializer(req).data)
