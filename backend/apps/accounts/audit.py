"""
Single entry point for writing auth-related events to the audit log.

Keeps the import-direction sane: views, auth helpers, and lockout code all
call `write_audit(...)` without each importing the admin_panel model
directly. If the model ever moves, only this file changes.
"""
from __future__ import annotations

import logging
from typing import Any

from django.contrib.auth import get_user_model

logger = logging.getLogger(__name__)

User = get_user_model()


def write_audit(
    *,
    actor: User | None = None,
    actor_email: str | None = None,
    action: str,
    target_type: str = "",
    target_id: str = "",
    **metadata: Any,
) -> None:
    """
    Write one row to the AdminAuditLog. Never raises — auditing must not
    break the request path.
    """
    try:
        # Import locally to avoid Django app-loading order issues at import time.
        from apps.admin_panel.models import AdminAuditLog

        resolved_actor = actor
        if resolved_actor is None and actor_email:
            try:
                resolved_actor = User.objects.filter(email=actor_email.lower()).first()
            except Exception:  # noqa: BLE001
                resolved_actor = None

        AdminAuditLog.objects.create(
            actor=resolved_actor,
            action=action,
            target_type=target_type,
            target_id=str(target_id) if target_id else "",
            metadata=metadata or {},
        )
    except Exception as exc:  # noqa: BLE001 — audit MUST NOT take down requests
        logger.warning("audit write failed: action=%s err=%s", action, exc)
