"""Support & escalation models (Phase 6).

A query portal: users raise tickets (incl. a confidential well-being category),
staff (Super Admin) triage by priority/status and reply. Priority doubles as the
escalation level.
"""
from __future__ import annotations

import uuid

from django.conf import settings
from django.db import models


class TicketCategory(models.TextChoices):
    GENERAL = "general", "General"
    TECHNICAL = "technical", "Technical"
    ACCOUNT = "account", "Account"
    WELLBEING = "wellbeing", "Well-being"


class TicketPriority(models.TextChoices):
    LOW = "low", "Low"
    NORMAL = "normal", "Normal"
    HIGH = "high", "High"
    URGENT = "urgent", "Urgent"


class TicketStatus(models.TextChoices):
    OPEN = "open", "Open"
    IN_PROGRESS = "in_progress", "In progress"
    RESOLVED = "resolved", "Resolved"
    CLOSED = "closed", "Closed"


class SupportTicket(models.Model):
    """A support query raised by a user, triaged by staff."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="support_tickets"
    )
    category = models.CharField(
        max_length=12, choices=TicketCategory.choices, default=TicketCategory.GENERAL
    )
    subject = models.CharField(max_length=200)
    priority = models.CharField(
        max_length=8, choices=TicketPriority.choices, default=TicketPriority.NORMAL, db_index=True
    )
    status = models.CharField(
        max_length=12, choices=TicketStatus.choices, default=TicketStatus.OPEN, db_index=True
    )
    assignee = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        null=True, blank=True,
        on_delete=models.SET_NULL,
        related_name="assigned_tickets",
    )
    # Well-being tickets are confidential — kept out of any non-staff aggregate view.
    is_confidential = models.BooleanField(default=False)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "support_ticket"
        ordering = ("-created_at",)
        indexes = [models.Index(fields=["status", "priority", "created_at"])]

    def __str__(self) -> str:
        return f"SupportTicket<{self.subject[:40]!r} {self.status}>"


class TicketMessage(models.Model):
    """A message in a ticket thread (from the requester or staff)."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    ticket = models.ForeignKey(SupportTicket, on_delete=models.CASCADE, related_name="messages")
    author = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="ticket_messages"
    )
    body = models.TextField()
    # True when written by staff (drives "new reply" notifications + styling).
    from_staff = models.BooleanField(default=False)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "support_ticket_message"
        ordering = ("created_at",)

    def __str__(self) -> str:
        return f"TicketMessage<{self.ticket_id} by {self.author_id}>"
