"""Notifications API: list, unread count, mark read / read-all."""
from __future__ import annotations

from rest_framework import generics
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Notification
from .serializers import NotificationSerializer


class NotificationListView(generics.ListAPIView):
    """GET /api/notifications/?unread=1 — the current user's notifications."""

    serializer_class = NotificationSerializer
    permission_classes = (IsAuthenticated,)

    def get_queryset(self):
        qs = Notification.objects.filter(recipient=self.request.user)
        if self.request.query_params.get("unread") in ("1", "true"):
            qs = qs.filter(is_read=False)
        return qs


class UnreadCountView(APIView):
    """GET /api/notifications/unread-count/ — count of unread notifications."""

    permission_classes = (IsAuthenticated,)

    def get(self, request):
        count = Notification.objects.filter(recipient=request.user, is_read=False).count()
        return Response({"unread": count})


class MarkReadView(APIView):
    """POST /api/notifications/<id>/read/ — mark one notification read."""

    permission_classes = (IsAuthenticated,)

    def post(self, request, id):
        updated = Notification.objects.filter(id=id, recipient=request.user).update(is_read=True)
        return Response({"updated": updated})


class MarkAllReadView(APIView):
    """POST /api/notifications/read-all/ — mark all the user's notifications read."""

    permission_classes = (IsAuthenticated,)

    def post(self, request):
        updated = Notification.objects.filter(recipient=request.user, is_read=False).update(
            is_read=True
        )
        return Response({"updated": updated})
