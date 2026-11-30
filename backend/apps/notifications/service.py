"""Notification creation + email fan-out (Phase 3.5).

``create_notification`` is idempotent on (recipient, event_id, kind) so
at-least-once bus redelivery is safe. Email is best-effort via Django's email
backend (console in dev — ADR-005 philosophy: no provider needed to demo).
"""
from __future__ import annotations

import logging

from django.conf import settings
from django.core.mail import send_mail

from .models import Notification

logger = logging.getLogger(__name__)


def create_notification(
    *,
    recipient_id,
    kind: str,
    title: str,
    body: str = "",
    data: dict | None = None,
    event_id: str = "",
) -> tuple[Notification, bool]:
    """Create one in-app notification; idempotent per (recipient, event_id, kind)."""
    if event_id:
        existing = Notification.objects.filter(
            recipient_id=recipient_id, event_id=event_id, kind=kind
        ).first()
        if existing is not None:
            return existing, False

    notification = Notification.objects.create(
        recipient_id=recipient_id,
        kind=kind,
        title=title,
        body=body,
        data=data or {},
        event_id=event_id,
    )
    return notification, True


def send_email_best_effort(*, to_email: str, subject: str, body: str) -> bool:
    """Send an email, swallowing failures (notifications must never block)."""
    if not to_email:
        return False
    try:
        send_mail(
            subject=subject,
            message=body,
            from_email=getattr(settings, "DEFAULT_FROM_EMAIL", "no-reply@bridgelyn.in"),
            recipient_list=[to_email],
            fail_silently=True,
        )
        return True
    except Exception:  # noqa: BLE001 — email is best-effort, never propagate
        logger.exception("Email send failed to %s", to_email)
        return False
