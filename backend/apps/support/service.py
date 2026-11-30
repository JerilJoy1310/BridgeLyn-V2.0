"""Support ticket flow (Phase 6).

Staff replies and status changes notify the requester via the bus; a new ticket
notifies staff handlers are out of scope (staff poll the queue).
"""
from __future__ import annotations

from django.db import transaction

from apps.events import publisher, types

from .models import SupportTicket, TicketCategory, TicketMessage, TicketStatus


class SupportError(Exception):
    """Raised on an invalid support operation."""


def create_ticket(*, user, category: str, subject: str, body: str, priority: str) -> SupportTicket:
    """Open a ticket with its first message."""
    with transaction.atomic():
        ticket = SupportTicket.objects.create(
            user=user,
            category=category,
            subject=subject.strip(),
            priority=priority,
            is_confidential=(category == TicketCategory.WELLBEING),
        )
        TicketMessage.objects.create(
            ticket=ticket, author=user, body=body.strip(), from_staff=False
        )
    return ticket


def _notify(user_id, ticket: SupportTicket, title: str, body: str) -> None:
    publisher.publish_event(
        event_type=types.NOTIFICATION_REQUESTED,
        aggregate_type="support_ticket",
        aggregate_id=str(ticket.id),
        payload={
            "kind": "support_update",
            "title": title,
            "body": body,
            "recipient_user_ids": [str(user_id)],
        },
    )


def add_message(*, ticket: SupportTicket, author, body: str, from_staff: bool) -> TicketMessage:
    """Append a reply; notify the other party."""
    with transaction.atomic():
        message = TicketMessage.objects.create(
            ticket=ticket, author=author, body=body.strip(), from_staff=from_staff
        )
        if from_staff and ticket.user_id != author.id:
            _notify(ticket.user_id, ticket, "Support replied", f"Re: {ticket.subject}")
    return message


def set_status(*, ticket: SupportTicket, status: str, assignee=None) -> SupportTicket:
    """Staff updates a ticket's status (and optionally assigns it)."""
    if status not in TicketStatus.values:
        raise SupportError(f"Invalid status: {status!r}")
    with transaction.atomic():
        ticket.status = status
        fields = ["status", "updated_at"]
        if assignee is not None:
            ticket.assignee = assignee
            fields.append("assignee")
        ticket.save(update_fields=fields)
        _notify(
            ticket.user_id, ticket,
            "Support ticket updated",
            f"'{ticket.subject}' is now {status.replace('_', ' ')}.",
        )
    return ticket
