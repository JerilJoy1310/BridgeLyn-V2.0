"""End-to-end test: upload résumé → get analysis."""
from __future__ import annotations

import fitz
import pytest
from django.core.files.uploadedfile import SimpleUploadedFile
from django.urls import reverse

from apps.accounts.tests.factories import RecruiterUserFactory, StudentUserFactory
from apps.ats.models import ResumeAnalysis

pytestmark = pytest.mark.django_db


def _resume_pdf() -> bytes:
    doc = fitz.open()
    page = doc.new_page()
    text = (
        "Jane Doe — Backend Engineer\n\n"
        "Experience\n"
        "- Built Django services that scaled to 50k rps.\n"
        "- Shipped Postgres + Redis + Docker stack.\n\n"
        "Skills\nPython, Django, Postgres, Redis, Docker, Git, REST.\n\n"
        "Education\nB.Tech, IIT Madras, 2022.\n"
    )
    page.insert_text((50, 72), text)
    blob = doc.tobytes()
    doc.close()
    return blob


def test_student_can_upload_resume(auth_client):
    student = StudentUserFactory()
    client = auth_client(student)
    upload = SimpleUploadedFile("resume.pdf", _resume_pdf(), content_type="application/pdf")
    res = client.post(
        reverse("ats:analyse"),
        {"file": upload, "target_role": "Backend Engineer"},
        format="multipart",
    )
    assert res.status_code == 201
    assert res.data["quality_score"] >= 0
    assert res.data["industry_match"] >= 0
    assert ResumeAnalysis.objects.filter(student=student).count() == 1


def test_recruiter_cannot_upload_resume(auth_client):
    recruiter = RecruiterUserFactory()
    client = auth_client(recruiter)
    upload = SimpleUploadedFile("resume.pdf", _resume_pdf(), content_type="application/pdf")
    res = client.post(
        reverse("ats:analyse"),
        {"file": upload, "target_role": "X"},
        format="multipart",
    )
    assert res.status_code == 403


def test_unsupported_format_returns_400(auth_client):
    student = StudentUserFactory()
    client = auth_client(student)
    upload = SimpleUploadedFile("resume.txt", b"hello world", content_type="text/plain")
    res = client.post(
        reverse("ats:analyse"),
        {"file": upload},
        format="multipart",
    )
    assert res.status_code == 400


def test_analyses_history_endpoint(auth_client):
    student = StudentUserFactory()
    client = auth_client(student)
    upload = SimpleUploadedFile("resume.pdf", _resume_pdf(), content_type="application/pdf")
    client.post(reverse("ats:analyse"), {"file": upload, "target_role": "Backend Engineer"}, format="multipart")
    res = client.get(reverse("ats:analyses"))
    assert res.status_code == 200
    assert res.data["count"] == 1
