"""Initiatives Hub API: browse/create, express interest, owner sees interests."""
from __future__ import annotations

from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from . import service
from .models import Initiative, InitiativeInterest, InitiativeStatus
from .serializers import (
    CreateInitiativeSerializer,
    InitiativeInterestSerializer,
    InitiativeSerializer,
    InterestSerializer,
)


class InitiativeListCreateView(generics.ListCreateAPIView):
    """GET (browse open, ?category= ?kind=) + POST (create) /api/initiatives/."""

    permission_classes = (IsAuthenticated,)

    def get_queryset(self):
        qs = Initiative.objects.filter(status=InitiativeStatus.OPEN).select_related("owner")
        category = self.request.query_params.get("category")
        if category:
            qs = qs.filter(category=category)
        kind = self.request.query_params.get("kind")
        if kind:
            qs = qs.filter(kind=kind)
        return qs

    def get_serializer_class(self):
        return CreateInitiativeSerializer if self.request.method == "POST" else InitiativeSerializer

    def create(self, request, *args, **kwargs):
        serializer = CreateInitiativeSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        initiative = service.create_initiative(owner=request.user, **serializer.validated_data)
        return Response(InitiativeSerializer(initiative).data, status=status.HTTP_201_CREATED)


class MyInitiativesView(generics.ListAPIView):
    """GET /api/initiatives/mine/ — the current user's initiatives."""

    serializer_class = InitiativeSerializer
    permission_classes = (IsAuthenticated,)

    def get_queryset(self):
        return Initiative.objects.filter(owner=self.request.user)


class ExpressInterestView(APIView):
    """POST /api/initiatives/<id>/interest/ — express interest in joining."""

    permission_classes = (IsAuthenticated,)

    def post(self, request, id):
        initiative = get_object_or_404(Initiative, id=id)
        serializer = InterestSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            interest = service.express_interest(
                initiative=initiative,
                user=request.user,
                message=serializer.validated_data["message"],
            )
        except service.InitiativeError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_409_CONFLICT)
        return Response(
            InitiativeInterestSerializer(interest).data, status=status.HTTP_201_CREATED
        )


class InitiativeInterestsView(generics.ListAPIView):
    """GET /api/initiatives/<id>/interests/ — interests on an initiative the user owns."""

    serializer_class = InitiativeInterestSerializer
    permission_classes = (IsAuthenticated,)

    def get_queryset(self):
        return InitiativeInterest.objects.filter(
            initiative_id=self.kwargs["id"], initiative__owner=self.request.user
        ).select_related("user")
