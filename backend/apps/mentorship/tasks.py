"""Celery tasks for mentorship reminders + no-show automation (Phase 3).

Registered on the beat schedule in settings (see ``CELERY_BEAT_SCHEDULE``). Both
delegate to the idempotent sweeps in ``reminders.py`` so they're safe to run on
any cadence and safe to retry.
"""
from __future__ import annotations

from celery import shared_task

from .reminders import flag_no_show_sessions, send_session_reminders


@shared_task(name="apps.mentorship.tasks.send_session_reminders", ignore_result=True)
def send_session_reminders_task() -> int:
    """Beat wrapper around :func:`apps.mentorship.reminders.send_session_reminders`."""
    return send_session_reminders()


@shared_task(name="apps.mentorship.tasks.flag_no_show_sessions", ignore_result=True)
def flag_no_show_sessions_task() -> int:
    """Beat wrapper around :func:`apps.mentorship.reminders.flag_no_show_sessions`."""
    return flag_no_show_sessions()
