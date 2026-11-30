"""Recruiter registration tests."""
from __future__ import annotations

import pytest
from django.urls import reverse

from apps.accounts.models import UserRole
from apps.recruiters.models import Company, RecruiterProfile

pytestmark = pytest.mark.django_db


def _payload(**overrides) -> dict:
    base = {
        "email": "hr@acme.com",
        "full_name": "Hiring Manager",
        "password": "strong-recruiter-pwd-2026",
        "company_name": "Acme Corp",
        "company_domain": "acme.com",
        "company_website": "https://acme.com",
        "plan": "free",
        "title": "Talent Acquisition",
    }
    base.update(overrides)
    return base


def test_recruiter_registration_creates_user_company_profile(api_client):
    res = api_client.post(reverse("recruiters:register"), _payload(), format="json")
    assert res.status_code == 201
    company = Company.objects.get(domain="acme.com")
    assert company.domain_verified is True
    profile = RecruiterProfile.objects.select_related("user", "company").get(company=company)
    assert profile.user.role == UserRole.RECRUITER


def test_recruiter_rejected_if_email_domain_mismatch(api_client):
    res = api_client.post(
        reverse("recruiters:register"),
        _payload(email="hr@gmail.com", company_domain="acme.com"),
        format="json",
    )
    assert res.status_code == 400
    assert "company_domain" in res.data
