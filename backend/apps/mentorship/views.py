"""Mentorship API: availability management, mentor browse, booking, sessions."""
from __future__ import annotations

from django.db.models import Q
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsMentor, IsStudent
from apps.mentors.models import MentorProfile

from . import booking, lifecycle, reviews
from .models import MentorAvailability, MentorEndorsement, MentorSession, SessionReview
from .serializers import (
    BookSessionSerializer,
    MentorAvailabilitySerializer,
    MentorBrowseSerializer,
    MentorEndorsementSerializer,
    MentorSessionSerializer,
    SessionReviewSerializer,
    SessionTransitionSerializer,
    SubmitEndorsementSerializer,
    SubmitReviewSerializer,
)


def _mentor_profile(user) -> MentorProfile:
    return get_object_or_404(MentorProfile, user=user)


class MentorAvailabilityListCreateView(generics.ListCreateAPIView):
    """GET/POST /api/mentorship/availability/ — the mentor's own windows."""

    serializer_class = MentorAvailabilitySerializer
    permission_classes = (IsMentor,)

    def get_queryset(self):
        return MentorAvailability.objects.filter(mentor__user=self.request.user)

    def perform_create(self, serializer):
        serializer.save(mentor=_mentor_profile(self.request.user))


class MentorAvailabilityDetailView(generics.RetrieveUpdateDestroyAPIView):
    """GET/PATCH/DELETE /api/mentorship/availability/<id>/ — own windows only."""

    serializer_class = MentorAvailabilitySerializer
    permission_classes = (IsMentor,)
    lookup_field = "id"

    def get_queryset(self):
        return MentorAvailability.objects.filter(mentor__user=self.request.user)


class MentorBrowseListView(generics.ListAPIView):
    """GET /api/mentorship/mentors/?domain= — verified mentors accepting sessions."""

    serializer_class = MentorBrowseSerializer
    permission_classes = (IsAuthenticated,)

    def get_queryset(self):
        qs = MentorProfile.objects.filter(is_verified=True, is_accepting_sessions=True)
        domain = self.request.query_params.get("domain")
        if domain:
            qs = qs.filter(Q(primary_domain=domain) | Q(secondary_domains__contains=[domain]))
        return qs.select_related("user").order_by("-average_rating", "-sessions_completed")


class MentorAvailabilityPublicView(generics.ListAPIView):
    """GET /api/mentorship/mentors/<mentor_id>/availability/ — active windows."""

    serializer_class = MentorAvailabilitySerializer
    permission_classes = (IsAuthenticated,)

    def get_queryset(self):
        return MentorAvailability.objects.filter(
            mentor_id=self.kwargs["mentor_id"], is_active=True
        )


class BookSessionView(APIView):
    """POST /api/mentorship/book/ — a student books a session."""

    permission_classes = (IsStudent,)

    def post(self, request):
        serializer = BookSessionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        data = serializer.validated_data

        mentor = get_object_or_404(MentorProfile, id=data["mentor"])
        try:
            session = booking.book_session(
                mentor=mentor,
                student=request.user,
                start=data["scheduled_start"],
                duration_minutes=data["duration_minutes"],
                mode=data["mode"],
                topic=data["topic"],
                student_notes=data["student_notes"],
            )
        except booking.BookingError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_409_CONFLICT)

        return Response(
            MentorSessionSerializer(session).data, status=status.HTTP_201_CREATED
        )


class MySessionsView(generics.ListAPIView):
    """GET /api/mentorship/sessions/ — sessions where the user is mentor or student."""

    serializer_class = MentorSessionSerializer
    permission_classes = (IsAuthenticated,)

    def get_queryset(self):
        user = self.request.user
        qs = MentorSession.objects.filter(
            Q(student=user) | Q(mentor__user=user)
        ).select_related("mentor__user", "student")
        status_param = self.request.query_params.get("status")
        if status_param:
            qs = qs.filter(status=status_param)
        return qs


class SessionTransitionView(APIView):
    """POST /api/mentorship/sessions/<id>/transition/ — confirm/complete/cancel/no_show."""

    permission_classes = (IsAuthenticated,)

    def post(self, request, id):
        session = get_object_or_404(
            MentorSession.objects.select_related("mentor__user", "student"), id=id
        )
        serializer = SessionTransitionSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            session = lifecycle.transition_session(
                session=session,
                action=serializer.validated_data["action"],
                actor=request.user,
                reason=serializer.validated_data["reason"],
            )
        except lifecycle.TransitionError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_409_CONFLICT)
        return Response(MentorSessionSerializer(session).data)


class SubmitReviewView(APIView):
    """POST /api/mentorship/sessions/<id>/review/ — student reviews a completed session."""

    permission_classes = (IsStudent,)

    def post(self, request, id):
        session = get_object_or_404(
            MentorSession.objects.select_related("mentor", "student"), id=id
        )
        serializer = SubmitReviewSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            review = reviews.submit_review(
                session=session,
                student=request.user,
                rating=serializer.validated_data["rating"],
                comment=serializer.validated_data["comment"],
            )
        except reviews.ReviewError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_409_CONFLICT)
        return Response(SessionReviewSerializer(review).data, status=status.HTTP_201_CREATED)


class MentorReviewsListView(generics.ListAPIView):
    """GET /api/mentorship/mentors/<mentor_id>/reviews/ — a mentor's public reviews."""

    serializer_class = SessionReviewSerializer
    permission_classes = (IsAuthenticated,)

    def get_queryset(self):
        return SessionReview.objects.filter(
            mentor_id=self.kwargs["mentor_id"]
        ).select_related("student")


class EndorseMentorView(APIView):
    """POST /api/mentorship/mentors/<mentor_id>/endorse/ — endorse a mentor for a skill."""

    permission_classes = (IsAuthenticated,)

    def post(self, request, mentor_id):
        mentor = get_object_or_404(MentorProfile, id=mentor_id)
        serializer = SubmitEndorsementSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            endorsement = reviews.add_endorsement(
                mentor=mentor, endorser=request.user, skill=serializer.validated_data["skill"]
            )
        except reviews.ReviewError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_409_CONFLICT)
        return Response(
            MentorEndorsementSerializer(endorsement).data, status=status.HTTP_201_CREATED
        )


class MentorEndorsementsListView(generics.ListAPIView):
    """GET /api/mentorship/mentors/<mentor_id>/endorsements/ — a mentor's endorsements."""

    serializer_class = MentorEndorsementSerializer
    permission_classes = (IsAuthenticated,)

    def get_queryset(self):
        return MentorEndorsement.objects.filter(
            mentor_id=self.kwargs["mentor_id"]
        ).select_related("endorser")
