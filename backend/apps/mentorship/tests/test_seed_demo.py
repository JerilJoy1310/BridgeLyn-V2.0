"""seed_demo: three loginable demo accounts; a private password on live sites."""
from __future__ import annotations

from io import StringIO

import pytest
from django.contrib.auth import get_user_model
from django.core.management import call_command
from django.core.management.base import CommandError

from apps.conferences.models import Event
from apps.jobs.models import Job

pytestmark = pytest.mark.django_db

EMAILS = ("student@demo.test", "mentor@demo.test", "recruiter@demo.test")


def logs_in(email: str, password: str) -> bool:
    user = get_user_model().objects.get(email=email)
    return user.is_active and user.email_verified and user.check_password(password)


def run(*args: str) -> str:
    out = StringIO()
    call_command("seed_demo", *args, stdout=out)
    return out.getvalue()


def test_local_default_password_logs_all_three_in(settings, monkeypatch):
    settings.DEBUG = True
    monkeypatch.delenv("DEMO_PASSWORD", raising=False)
    output = run()
    for email in EMAILS:
        assert logs_in(email, "demopass1234")
    assert "demopass1234" in output
    assert Job.objects.filter(company__name="DemoCo").count() == 2
    assert Event.objects.count() == 1


def test_live_site_refuses_the_published_default(settings, monkeypatch):
    settings.DEBUG = False
    monkeypatch.delenv("DEMO_PASSWORD", raising=False)
    with pytest.raises(CommandError, match="Set DEMO_PASSWORD"):
        run()


def test_live_site_rejects_a_weak_password(settings, monkeypatch):
    settings.DEBUG = False
    monkeypatch.setenv("DEMO_PASSWORD", "12345")
    with pytest.raises(CommandError, match="too weak"):
        run()


def test_chosen_password_is_used_and_never_printed(settings, monkeypatch):
    settings.DEBUG = False
    secret = "Bridge-Demo-Login-2026!"
    monkeypatch.setenv("DEMO_PASSWORD", secret)
    output = run("--accounts-only")
    for email in EMAILS:
        assert logs_in(email, secret)
    assert secret not in output
    assert "the DEMO_PASSWORD you set" in output
    # Accounts only: no sample jobs or event for real visitors to see.
    assert not Job.objects.exists()
    assert not Event.objects.exists()


def test_rerun_resets_the_password(settings, monkeypatch):
    settings.DEBUG = False
    monkeypatch.setenv("DEMO_PASSWORD", "First-Demo-Password-1")
    run("--accounts-only")
    monkeypatch.setenv("DEMO_PASSWORD", "Second-Demo-Password-2")
    run("--accounts-only")
    assert not logs_in("mentor@demo.test", "First-Demo-Password-1")
    assert logs_in("mentor@demo.test", "Second-Demo-Password-2")
