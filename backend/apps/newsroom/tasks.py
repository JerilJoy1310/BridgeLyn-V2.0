"""Celery task for periodic newsroom generation (Phase 5)."""
from __future__ import annotations

from celery import shared_task

from .generation import generate_default_stories


@shared_task(name="apps.newsroom.tasks.generate_daily_stories", ignore_result=True)
def generate_daily_stories() -> int:
    """Beat wrapper — generate the default set of stories."""
    return generate_default_stories()
