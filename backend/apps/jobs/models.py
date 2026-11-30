"""Jobs board models (Phase 4).

A recruiter posts a ``Job`` under their ``Company``; a student submits one
``JobApplication`` per job. Recruiters move applications through a status pipeline;
optional AI screening (AI satellite) fills ``ai_score``/``ai_summary``.
"""
from __future__ import annotations

import uuid

from django.conf import settings
from django.db import models


class EmploymentType(models.TextChoices):
    FULL_TIME = "full_time", "Full-time"
    PART_TIME = "part_time", "Part-time"
    INTERNSHIP = "internship", "Internship"
    CONTRACT = "contract", "Contract"


class WorkMode(models.TextChoices):
    REMOTE = "remote", "Remote"
    HYBRID = "hybrid", "Hybrid"
    ONSITE = "onsite", "On-site"


class ApplicationStatus(models.TextChoices):
    APPLIED = "applied", "Applied"
    SCREENING = "screening", "Screening"
    SHORTLISTED = "shortlisted", "Shortlisted"
    REJECTED = "rejected", "Rejected"
    HIRED = "hired", "Hired"


class Job(models.Model):
    """An open role posted by a recruiter on behalf of their company."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    company = models.ForeignKey(
        "recruiters.Company", on_delete=models.CASCADE, related_name="jobs"
    )
    posted_by = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="posted_jobs"
    )
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True, default="")
    location = models.CharField(max_length=160, blank=True, default="")
    employment_type = models.CharField(
        max_length=16, choices=EmploymentType.choices, default=EmploymentType.FULL_TIME
    )
    work_mode = models.CharField(
        max_length=10, choices=WorkMode.choices, default=WorkMode.ONSITE
    )
    skills = models.JSONField(default=list, blank=True)
    min_experience_years = models.PositiveSmallIntegerField(default=0)
    is_open = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "jobs_job"
        ordering = ("-created_at",)
        indexes = [models.Index(fields=["is_open", "-created_at"])]

    def __str__(self) -> str:
        return f"Job<{self.title} @ {self.company_id}>"


class JobApplication(models.Model):
    """A student's application to a job. One per (job, applicant)."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    job = models.ForeignKey(Job, on_delete=models.CASCADE, related_name="applications")
    applicant = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="job_applications"
    )
    cover_note = models.TextField(blank=True, default="")
    status = models.CharField(
        max_length=12, choices=ApplicationStatus.choices, default=ApplicationStatus.APPLIED,
        db_index=True,
    )
    # Recruiter AI screening (AI satellite) — null/empty until scored.
    ai_score = models.PositiveSmallIntegerField(null=True, blank=True)
    ai_summary = models.TextField(blank=True, default="")
    # Structured screening detail: {strengths, concerns, recommendation, mocked}.
    ai_details = models.JSONField(default=dict, blank=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "jobs_application"
        ordering = ("-created_at",)
        constraints = [
            models.UniqueConstraint(fields=["job", "applicant"], name="unique_application_per_job"),
        ]

    def __str__(self) -> str:
        return f"JobApplication<{self.applicant_id} -> {self.job_id} {self.status}>"
