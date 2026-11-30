"""Events & Conferences API: browse/host, register, my events, attendees."""
from __future__ import annotations

from django.shortcuts import get_object_or_404
from django.utils import timezone
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from . import service
from .models import Event, EventRegistration
from .serializers import CreateEventSerializer, EventRegistrationSerializer, EventSerializer


class EventListCreateView(generics.ListCreateAPIView):
    """GET (upcoming published, ?category=) + POST (host an event)."""

    permission_classes = (IsAuthenticated,)

    def get_queryset(self):
        qs = Event.objects.filter(is_published=True, starts_at__gte=timezone.now()).select_related(
            "host"
        )
        category = self.request.query_params.get("category")
        if category:
            qs = qs.filter(category=category)
        return qs

    def get_serializer_class(self):
        return CreateEventSerializer if self.request.method == "POST" else EventSerializer

    def create(self, request, *args, **kwargs):
        serializer = CreateEventSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        event = service.create_event(host=request.user, **serializer.validated_data)
        return Response(EventSerializer(event).data, status=status.HTTP_201_CREATED)


class MyEventsView(generics.ListAPIView):
    """GET /api/conferences/mine/ — events the user hosts."""

    serializer_class = EventSerializer
    permission_classes = (IsAuthenticated,)

    def get_queryset(self):
        return Event.objects.filter(host=self.request.user)


class MyRegistrationsView(generics.ListAPIView):
    """GET /api/conferences/my-registrations/ — events the user is attending."""

    serializer_class = EventSerializer
    permission_classes = (IsAuthenticated,)

    def get_queryset(self):
        event_ids = EventRegistration.objects.filter(user=self.request.user).values_list(
            "event_id", flat=True
        )
        return Event.objects.filter(id__in=event_ids)


class RegisterView(APIView):
    """POST/DELETE /api/conferences/<id>/register/ — register / cancel."""

    permission_classes = (IsAuthenticated,)

    def post(self, request, id):
        event = get_object_or_404(Event, id=id)
        try:
            service.register(event=event, user=request.user)
        except service.EventError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_409_CONFLICT)
        return Response({"registered": True}, status=status.HTTP_201_CREATED)

    def delete(self, request, id):
        event = get_object_or_404(Event, id=id)
        removed = service.cancel_registration(event=event, user=request.user)
        return Response({"registered": False, "cancelled": removed})


class AttendeesView(generics.ListAPIView):
    """GET /api/conferences/<id>/attendees/ — attendees for an event the user hosts."""

    serializer_class = EventRegistrationSerializer
    permission_classes = (IsAuthenticated,)

    def get_queryset(self):
        return EventRegistration.objects.filter(
            event_id=self.kwargs["id"], event__host=self.request.user
        ).select_related("user")
