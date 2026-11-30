"""Publisher writes validated events to the transactional outbox."""
from __future__ import annotations

import pytest
from django.db import transaction

from apps.events import publisher, types
from apps.events.models import OutboxEvent

pytestmark = pytest.mark.django_db


def test_publish_creates_pending_outbox_row():
    event = publisher.publish_event(
        event_type=types.POST_CREATED,
        aggregate_type="post",
        aggregate_id="abc-123",
        payload={"author_id": "u1"},
        nudge=False,
    )

    stored = OutboxEvent.objects.get(pk=event.id)
    assert stored.status == OutboxEvent.Status.PENDING
    assert stored.event_type == types.POST_CREATED
    assert stored.aggregate_id == "abc-123"
    assert stored.payload == {"author_id": "u1"}
    assert stored.published_at is None
    assert stored.attempts == 0


def test_publish_rejects_unknown_event_type():
    with pytest.raises(publisher.UnknownEventError):
        publisher.publish_event(
            event_type="post.exploded",
            aggregate_type="post",
            aggregate_id="x",
            nudge=False,
        )
    assert OutboxEvent.objects.count() == 0


def test_publish_defaults_payload_to_empty_dict():
    event = publisher.publish_event(
        event_type=types.USER_REGISTERED,
        aggregate_type="user",
        aggregate_id="u9",
        nudge=False,
    )
    assert event.payload == {}


def test_publish_rolls_back_with_failed_transaction():
    """An outbox row must not survive a rolled-back business transaction."""
    with pytest.raises(RuntimeError):
        with transaction.atomic():
            publisher.publish_event(
                event_type=types.POST_LIKED,
                aggregate_type="post",
                aggregate_id="p1",
                nudge=False,
            )
            raise RuntimeError("business logic failed")

    assert OutboxEvent.objects.count() == 0


def test_nudge_schedules_relay_on_commit(monkeypatch, django_capture_on_commit_callbacks):
    calls = {"n": 0}

    class _FakeTask:
        def delay(self):
            calls["n"] += 1

    monkeypatch.setattr("apps.events.tasks.relay_outbox_events", _FakeTask())

    with django_capture_on_commit_callbacks(execute=True):
        publisher.publish_event(
            event_type=types.POST_CREATED,
            aggregate_type="post",
            aggregate_id="p2",
            nudge=True,
        )
        assert calls["n"] == 0  # not until commit fires
    assert calls["n"] == 1
