"""Support API: user query portal + Super Admin queue."""
from __future__ import annotations

from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsSuperAdmin

from . import service
from .models import SupportTicket
from .serializers import (
    CreateTicketSerializer,
    ReplySerializer,
    StatusSerializer,
    SupportTicketSerializer,
    TicketDetailSerializer,
)


def _is_staff(user) -> bool:
    return user.role == "super_admin"


class TicketListCreateView(generics.ListCreateAPIView):
    """GET (my tickets) + POST (open a ticket)."""

    permission_classes = (IsAuthenticated,)

    def get_queryset(self):
        return SupportTicket.objects.filter(user=self.request.user)

    def get_serializer_class(self):
        return CreateTicketSerializer if self.request.method == "POST" else SupportTicketSerializer

    def create(self, request, *args, **kwargs):
        serializer = CreateTicketSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        ticket = service.create_ticket(user=request.user, **serializer.validated_data)
        return Response(SupportTicketSerializer(ticket).data, status=status.HTTP_201_CREATED)


class TicketDetailView(APIView):
    """GET /api/support/tickets/<id>/ — ticket + thread (owner or staff)."""

    permission_classes = (IsAuthenticated,)

    def _get(self, request, id) -> SupportTicket:
        ticket = get_object_or_404(SupportTicket.objects.prefetch_related("messages"), id=id)
        if ticket.user_id != request.user.id and not _is_staff(request.user):
            return None
        return ticket

    def get(self, request, id):
        ticket = self._get(request, id)
        if ticket is None:
            return Response(status=status.HTTP_404_NOT_FOUND)
        return Response(TicketDetailSerializer(ticket).data)


class TicketReplyView(APIView):
    """POST /api/support/tickets/<id>/messages/ — reply (owner or staff)."""

    permission_classes = (IsAuthenticated,)

    def post(self, request, id):
        ticket = get_object_or_404(SupportTicket, id=id)
        is_staff = _is_staff(request.user)
        if ticket.user_id != request.user.id and not is_staff:
            return Response(status=status.HTTP_404_NOT_FOUND)
        serializer = ReplySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        service.add_message(
            ticket=ticket, author=request.user, body=serializer.validated_data["body"],
            from_staff=is_staff,
        )
        ticket.refresh_from_db()
        return Response(TicketDetailSerializer(ticket).data, status=status.HTTP_201_CREATED)


class TicketStatusView(APIView):
    """POST /api/support/tickets/<id>/status/ — staff updates status."""

    permission_classes = (IsSuperAdmin,)

    def post(self, request, id):
        ticket = get_object_or_404(SupportTicket, id=id)
        serializer = StatusSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            ticket = service.set_status(
                ticket=ticket, status=serializer.validated_data["status"], assignee=request.user
            )
        except service.SupportError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        return Response(SupportTicketSerializer(ticket).data)


class SupportQueueView(generics.ListAPIView):
    """GET /api/support/admin/queue/?status=&priority= — staff triage queue."""

    serializer_class = SupportTicketSerializer
    permission_classes = (IsSuperAdmin,)

    def get_queryset(self):
        qs = SupportTicket.objects.exclude(status="closed").select_related("user")
        status_param = self.request.query_params.get("status")
        if status_param:
            qs = qs.filter(status=status_param)
        priority = self.request.query_params.get("priority")
        if priority:
            qs = qs.filter(priority=priority)
        return qs
