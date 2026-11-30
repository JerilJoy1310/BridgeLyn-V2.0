"""Seed a demoable mentorship scenario: one mentor (with wide availability)
and one student, both email-verified and loginable.

Idempotent — safe to re-run. Intended for local demos only.

    python manage.py seed_demo
"""
from __future__ import annotations

from datetime import time, timedelta

from django.contrib.auth import get_user_model
from django.core.management.base import BaseCommand
from django.utils import timezone

from apps.accounts.models import UserRole
from apps.conferences.models import Event
from apps.jobs.models import Job
from apps.mentors.models import ExpertiseDomain, MentorProfile
from apps.mentorship.models import MentorAvailability
from apps.recruiters.models import Company, RecruiterProfile
from apps.students.models import StudentProfile

User = get_user_model()

PASSWORD = "demopass1234"  # noqa: S105 — local demo credential only
MENTOR_EMAIL = "mentor@demo.test"
STUDENT_EMAIL = "student@demo.test"
RECRUITER_EMAIL = "recruiter@demo.test"


class Command(BaseCommand):
    help = "Seed a demo mentor (with availability) + student for local demos."

    def handle(self, *args, **options) -> None:
        mentor_user, _ = User.objects.get_or_create(
            email=MENTOR_EMAIL,
            defaults={"role": UserRole.MENTOR, "full_name": "Dr. Asha Rao", "email_verified": True},
        )
        mentor_user.set_password(PASSWORD)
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
        student_user.set_password(PASSWORD)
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
        recruiter_user.set_password(PASSWORD)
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

        if not Job.objects.filter(company=company).exists():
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
        if not Event.objects.filter(host=mentor_user).exists():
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

        self.stdout.write(self.style.SUCCESS("Demo data seeded:"))
        self.stdout.write(f"  Mentor    : {MENTOR_EMAIL} / {PASSWORD}")
        self.stdout.write(f"  Student   : {STUDENT_EMAIL} / {PASSWORD}")
        self.stdout.write(f"  Recruiter : {RECRUITER_EMAIL} / {PASSWORD}")
        self.stdout.write("  Mentor has availability every day 00:00–23:00 IST.")
        self.stdout.write("  DemoCo has 2 open jobs.")
