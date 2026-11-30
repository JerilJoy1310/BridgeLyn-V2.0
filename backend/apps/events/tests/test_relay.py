"""Relay drains pending outbox rows onto the stream with retry/park semantics."""
from __future__ import annotations

import pytest

from apps.events import relay, types
from apps.events.models import OutboxEvent

pytestmark = pytest.mark.django_db


def _make_pending(event_type: str = types.POST_CREATED) -> OutboxEvent:
    return OutboxEvent.objects.create(
        event_type=event_type,
        aggregate_type="post",
        aggregate_id="p1",
        payload={"k": "v"},
    )


def test_relay_publishes_and_marks_published(monkeypatch):
    sent: list[dict] = []
    monkeypatch.setattr(relay.streams, "publish", lambda **kw: sent.append(kw) or "1-0")

    _make_pending()
    count = relay.relay_pending_events()

    assert count == 1
    assert len(sent) == 1
    assert sent[0]["event_type"] == types.POST_CREATED
    row = OutboxEvent.objects.get()
    assert row.status == OutboxEvent.Status.PUBLISHED
    assert row.published_at is not None


def test_relay_skips_already_published(monkeypatch):
    sent: list[dict] = []
    monkeypatch.setattr(relay.streams, "publish", lambda **kw: sent.append(kw) or "1-0")

    OutboxEvent.objects.create(
        event_type=types.POST_CREATED,
        aggregate_type="post",
        aggregate_id="p1",
        status=OutboxEvent.Status.PUBLISHED,
    )
    assert relay.relay_pending_events() == 0
    assert sent == []


def test_relay_retries_then_parks_as_failed(monkeypatch, settings):
    settings.EVENT_OUTBOX_MAX_ATTEMPTS = 2

    def boom(**kw):
        raise ConnectionError("redis down")

    monkeypatch.setattr(relay.streams, "publish", boom)
    _make_pending()

    # First run: attempt 1, stays pending for retry.
    assert relay.relay_pending_events() == 0
    row = OutboxEvent.objects.get()
    assert row.status == OutboxEvent.Status.PENDING
    assert row.attempts == 1
    assert "redis down" in row.last_error

    # Second run: attempt 2 hits the ceiling -> parked as FAILED.
    assert relay.relay_pending_events() == 0
    row.refresh_from_db()
    assert row.status == OutboxEvent.Status.FAILED
    assert row.attempts == 2


def test_relay_isolates_one_bad_row(monkeypatch):
    """A failing row must not stop a healthy row in the same batch."""
    good = _make_pending(types.POST_CREATED)
    bad = _make_pending(types.POST_LIKED)

    def selective(**kw):
        if kw["event_id"] == str(bad.id):
            raise ConnectionError("nope")
        return "1-0"

    monkeypatch.setattr(relay.streams, "publish", selective)
    count = relay.relay_pending_events()

    assert count == 1
    good.refresh_from_db()
    bad.refresh_from_db()
    assert good.status == OutboxEvent.Status.PUBLISHED
    assert bad.status == OutboxEvent.Status.PENDING
    assert bad.attempts == 1


def test_relay_respects_batch_size(monkeypatch):
    monkeypatch.setattr(relay.streams, "publish", lambda **kw: "1-0")
    for _ in range(3):
        _make_pending()

    assert relay.relay_pending_events(batch_size=2) == 2
    assert OutboxEvent.objects.filter(status=OutboxEvent.Status.PENDING).count() == 1
