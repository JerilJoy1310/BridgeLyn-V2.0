"""Jobs board write operations (Phase 4).

Posting, applying, and status transitions emit bus events so notifications (and
later recruiter AI screening) react without coupling to the jobs app.
"""
from __future__ import annotations

from django.db import IntegrityError, transaction

from apps.events import publisher, types

from .models import ApplicationStatus, Job, JobApplication


class JobError(Exception):
    """Raised on an invalid jobs operation (closed job, duplicate apply, etc.)."""


def post_job(*, recruiter_profile, **fields) -> Job:
    """Create a job under the recruiter's company and announce it."""
    with transaction.atomic():
        job = Job.objects.create(
            company=recruiter_profile.company,
            posted_by=recruiter_profile.user,
            **fields,
        )
        publisher.publish_event(
            event_type=types.JOB_POSTED,
            aggregate_type="job",
            aggregate_id=str(job.id),
            payload={"job_id": str(job.id), "company_id": str(job.company_id)},
        )
    return job


def apply_to_job(*, job: Job, applicant, cover_note: str = "") -> JobApplication:
    """Submit an application; one per (job, applicant). Emits for notify + screening."""
    if not job.is_open:
        raise JobError("This job is no longer accepting applications.")
    try:
        with transaction.atomic():
            application = JobApplication.objects.create(
                job=job, applicant=applicant, cover_note=cover_note.strip()
            )
            publisher.publish_event(
                event_type=types.JOB_APPLICATION_SUBMITTED,
                aggregate_type="job_application",
                aggregate_id=str(application.id),
                payload={
                    "job_id": str(job.id),
                    "job_title": job.title,
                    "application_id": str(application.id),
                    "applicant_id": str(applicant.id),
                    "recruiter_user_id": str(job.posted_by_id),
                },
            )
    except IntegrityError as exc:
        raise JobError("You have already applied to this job.") from exc
    return application


def set_application_status(*, application: JobApplication, status: str) -> JobApplication:
    """Move an application to a new status and notify the applicant."""
    if status not in ApplicationStatus.values:
        raise JobError(f"Invalid status: {status!r}")
    with transaction.atomic():
        application.status = status
        application.save(update_fields=["status", "updated_at"])
        publisher.publish_event(
            event_type=types.JOB_APPLICATION_STATUS_CHANGED,
            aggregate_type="job_application",
            aggregate_id=str(application.id),
            payload={
                "job_id": str(application.job_id),
                "job_title": application.job.title,
                "application_id": str(application.id),
                "applicant_id": str(application.applicant_id),
                "status": status,
            },
        )
    return application
