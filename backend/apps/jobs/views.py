"""Jobs board API: browse/post jobs, apply, recruiter pipeline, student tracking."""
from __future__ import annotations

from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.accounts.permissions import IsRecruiter, IsStudent
from apps.recruiters.models import RecruiterProfile

from . import screening, service
from .models import Job, JobApplication
from .serializers import (
    ApplySerializer,
    CreateJobSerializer,
    JobApplicationSerializer,
    JobSerializer,
    StatusSerializer,
)


def _recruiter_profile(user) -> RecruiterProfile:
    return get_object_or_404(RecruiterProfile, user=user)


class JobListCreateView(generics.ListCreateAPIView):
    """GET (browse open jobs, ?skill=&type=) + POST (recruiter posts a job)."""

    permission_classes = (IsAuthenticated,)

    def get_permissions(self):
        if self.request.method == "POST":
            return (IsRecruiter(),)
        return (IsAuthenticated(),)

    def get_queryset(self):
        qs = Job.objects.filter(is_open=True).select_related("company")
        skill = self.request.query_params.get("skill")
        if skill:
            qs = qs.filter(skills__contains=[skill])
        job_type = self.request.query_params.get("type")
        if job_type:
            qs = qs.filter(employment_type=job_type)
        return qs

    def get_serializer_class(self):
        return CreateJobSerializer if self.request.method == "POST" else JobSerializer

    def create(self, request, *args, **kwargs):
        serializer = CreateJobSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        job = service.post_job(
            recruiter_profile=_recruiter_profile(request.user), **serializer.validated_data
        )
        return Response(JobSerializer(job).data, status=status.HTTP_201_CREATED)


class MyJobsView(generics.ListAPIView):
    """GET /api/jobs/mine/ — jobs posted by the recruiter's company."""

    serializer_class = JobSerializer
    permission_classes = (IsRecruiter,)

    def get_queryset(self):
        profile = _recruiter_profile(self.request.user)
        return Job.objects.filter(company=profile.company).select_related("company")


class JobDetailView(generics.RetrieveAPIView):
    """GET /api/jobs/<id>/ — public job detail."""

    serializer_class = JobSerializer
    permission_classes = (IsAuthenticated,)
    lookup_field = "id"
    queryset = Job.objects.select_related("company")


class ApplyView(APIView):
    """POST /api/jobs/<id>/apply/ — a student applies."""

    permission_classes = (IsStudent,)

    def post(self, request, id):
        job = get_object_or_404(Job, id=id)
        serializer = ApplySerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            application = service.apply_to_job(
                job=job, applicant=request.user, cover_note=serializer.validated_data["cover_note"]
            )
        except service.JobError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_409_CONFLICT)
        return Response(JobApplicationSerializer(application).data, status=status.HTTP_201_CREATED)


class MyApplicationsView(generics.ListAPIView):
    """GET /api/jobs/my-applications/ — the student's applications."""

    serializer_class = JobApplicationSerializer
    permission_classes = (IsStudent,)

    def get_queryset(self):
        return JobApplication.objects.filter(applicant=self.request.user).select_related("job")


class JobApplicantsView(generics.ListAPIView):
    """GET /api/jobs/<id>/applications/ — applicants for a job the recruiter owns."""

    serializer_class = JobApplicationSerializer
    permission_classes = (IsRecruiter,)

    def get_queryset(self):
        profile = _recruiter_profile(self.request.user)
        return JobApplication.objects.filter(
            job_id=self.kwargs["id"], job__company=profile.company
        ).select_related("applicant", "job")


class ApplicationStatusView(APIView):
    """POST /api/jobs/applications/<id>/status/ — recruiter moves an application."""

    permission_classes = (IsRecruiter,)

    def post(self, request, id):
        profile = _recruiter_profile(request.user)
        application = get_object_or_404(
            JobApplication.objects.select_related("job"), id=id, job__company=profile.company
        )
        serializer = StatusSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            application = service.set_application_status(
                application=application, status=serializer.validated_data["status"]
            )
        except service.JobError as exc:
            return Response({"detail": str(exc)}, status=status.HTTP_400_BAD_REQUEST)
        return Response(JobApplicationSerializer(application).data)


class ScreenApplicationView(APIView):
    """POST /api/jobs/applications/<id>/screen/ — AI-score an application (recruiter)."""

    permission_classes = (IsRecruiter,)

    def post(self, request, id):
        profile = _recruiter_profile(request.user)
        application = get_object_or_404(
            JobApplication.objects.select_related("job", "applicant"),
            id=id,
            job__company=profile.company,
        )
        application = screening.screen_application(application)
        return Response(JobApplicationSerializer(application).data)
