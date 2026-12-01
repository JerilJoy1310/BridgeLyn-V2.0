"""Seed demo logins: a mentor (with wide availability), a student and a
recruiter, all email-verified and loginable, plus DemoCo's two sample jobs and
a sample event.

Idempotent — safe to re-run; re-running resets the three passwords.

    python manage.py seed_demo                  # local: default password
    DEMO_PASSWORD=... python manage.py seed_demo --accounts-only   # live site

The default password is published in this repo, so outside DEBUG the command
requires DEMO_PASSWORD (checked by the site's password rules) and never prints
it. `--accounts-only` skips the sample jobs and event, which every visitor of
a live site would otherwise see.
"""
from __future__ import annotations

from datetime import time, timedelta

import os

from django.conf import settings
from django.contrib.auth import get_user_model
from django.contrib.auth.password_validation import validate_password
from django.core.exceptions import ValidationError
from django.core.management.base import BaseCommand, CommandError
from django.utils import timezone

from apps.accounts.models import UserRole
from apps.conferences.models import Event
from apps.jobs.models import Job
from apps.mentors.models import ExpertiseDomain, MentorProfile
from apps.mentorship.models import MentorAvailability
from apps.recruiters.models import Company, RecruiterProfile
from apps.students.models import StudentProfile

User = get_user_model()

PASSWORD = "demopass1234"  # noqa: S105 — local demo credential only (DEBUG)
MENTOR_EMAIL = "mentor@demo.test"
STUDENT_EMAIL = "student@demo.test"
RECRUITER_EMAIL = "recruiter@demo.test"


class Command(BaseCommand):
    help = "Seed demo logins (mentor, student, recruiter) and, unless --accounts-only, sample jobs and an event."

    def add_arguments(self, parser) -> None:
        parser.add_argument(
            "--accounts-only",
            action="store_true",
            help="Create the three logins and their profiles, without DemoCo's sample jobs or the sample event.",
        )

    def _password(self) -> tuple[str, bool]:
        """The demo password and whether it came from DEMO_PASSWORD."""
        chosen = os.environ.get("DEMO_PASSWORD", "")
        if chosen:
            if not settings.DEBUG:
                try:
                    validate_password(chosen)
                except ValidationError as exc:
                    raise CommandError("DEMO_PASSWORD is too weak: " + " ".join(exc.messages)) from exc
            return chosen, True
        if not settings.DEBUG:
            raise CommandError(
                "Set DEMO_PASSWORD. The default demo password is published in the repository, "
                "so it is only used when DEBUG is on."
            )
        return PASSWORD, False

    def handle(self, *args, **options) -> None:
        password, from_env = self._password()
        mentor_user, _ = User.objects.get_or_create(
            email=MENTOR_EMAIL,
            defaults={"role": UserRole.MENTOR, "full_name": "Dr. Asha Rao", "email_verified": True},
        )
        mentor_user.set_password(password)
        mentor_user.role = UserRole.MENTOR
        mentor_user.email_verified = True
        mentor_user.save()

        profile, _ = MentorProfile.objects.get_or_create(
            user=mentor_user,
            defaults={
                "headline": "Staff Engineer · ex-FAANG · 12 yrs",
                "primary_domain": ExpertiseDomain.SOFTWARE_ENGINEERING,
                "years_of_experience": 12,
                "is_verified": True,
                "is_accepting_sessions": True,
            },
        )

        # Wide availability (every day 00:00–23:00 IST) so any future daytime
        # slot the demoer picks is bookable.
        if not profile.availabilities.exists():
            MentorAvailability.objects.bulk_create(
                [
                    MentorAvailability(
                        mentor=profile,
                        weekday=wd,
                        start_time=time(0, 0),
                        end_time=time(23, 0),
                        timezone="Asia/Kolkata",
                    )
                    for wd in range(7)
                ]
            )

        student_user, _ = User.objects.get_or_create(
            email=STUDENT_EMAIL,
            defaults={"role": UserRole.STUDENT, "full_name": "Rahul Menon", "email_verified": True},
        )
        student_user.set_password(password)
        student_user.role = UserRole.STUDENT
        student_user.email_verified = True
        student_user.save()

        # Student profile so talent search + candidate detail have data (Phase 5).
        StudentProfile.objects.get_or_create(
            user=student_user,
            defaults={
                "institution": "IIT Bombay",
                "education_level": "undergrad",
                "graduation_year": 2026,
                "skills": ["python", "django", "react"],
                "target_roles": ["Backend Engineer"],
                "target_domains": ["software_engineering"],
                "onboarding_completed": True,
            },
        )

        # Recruiter + company + a couple of open jobs (Phase 4 demo).
        recruiter_user, _ = User.objects.get_or_create(
            email=RECRUITER_EMAIL,
            defaults={
                "role": UserRole.RECRUITER,
                "full_name": "Priya Nair",
                "email_verified": True,
            },
        )
        recruiter_user.set_password(password)
        recruiter_user.role = UserRole.RECRUITER
        recruiter_user.email_verified = True
        recruiter_user.save()

        company, _ = Company.objects.get_or_create(
            domain="democo.test",
            defaults={"name": "DemoCo", "domain_verified": True},
        )
        recruiter_profile, _ = RecruiterProfile.objects.get_or_create(
            user=recruiter_user, defaults={"company": company, "title": "Talent Lead"}
        )

        if not options["accounts_only"] and not Job.objects.filter(company=company).exists():
            Job.objects.bulk_create(
                [
                    Job(
                        company=company,
                        posted_by=recruiter_user,
                        title="Backend Engineer (Python/Django)",
                        description="Build APIs and services for a high-growth product.",
                        location="Bengaluru",
                        employment_type="full_time",
                        work_mode="hybrid",
                        skills=["python", "django", "postgres"],
                        min_experience_years=1,
                    ),
                    Job(
                        company=company,
                        posted_by=recruiter_user,
                        title="Frontend Intern (React)",
                        description="Ship UI features with React + TypeScript.",
                        location="Remote",
                        employment_type="internship",
                        work_mode="remote",
                        skills=["react", "typescript"],
                    ),
                ]
            )

        # A community event (Phase 6) hosted by the mentor.
        if not options["accounts_only"] and not Event.objects.filter(host=mentor_user).exists():
            Event.objects.create(
                host=mentor_user,
                title="Breaking into Tech — Fireside Chat",
                description="An informal Q&A on landing your first engineering role.",
                category="fireside",
                mode="online",
                starts_at=timezone.now() + timedelta(days=5),
                meeting_url="https://meet.example.com/fireside",
                capacity=100,
            )

        # Never echo a chosen password: deploy logs of a public repo are public.
        shown = "the DEMO_PASSWORD you set" if from_env else password
        self.stdout.write(self.style.SUCCESS("Demo logins ready:"))
        self.stdout.write(f"  Mentor    : {MENTOR_EMAIL} / {shown}")
        self.stdout.write(f"  Student   : {STUDENT_EMAIL} / {shown}")
        self.stdout.write(f"  Recruiter : {RECRUITER_EMAIL} / {shown}")
        if options["accounts_only"]:
            self.stdout.write("  (accounts only: no sample jobs or event)")
        self.stdout.write("  Mentor has availability every day 00:00–23:00 IST.")
        self.stdout.write("  DemoCo has 2 open jobs.")
