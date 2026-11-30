"""Consumer registry, dispatch, and the read→dispatch→ack loop."""
from __future__ import annotations

import pytest

from apps.events import consumer, streams, types


@pytest.fixture(autouse=True)
def _clear_registry():
    """Each test starts with an empty handler registry."""
    consumer._REGISTRY.clear()
    yield
    consumer._REGISTRY.clear()


def test_event_from_fields_parses_payload():
    event = consumer.Event.from_fields(
        {
            "event_id": "e1",
            "event_type": types.POST_CREATED,
            "aggregate_type": "post",
            "aggregate_id": "p1",
            "data": '{"author_id":"u1"}',
        }
    )
    assert event.id == "e1"
    assert event.type == types.POST_CREATED
    assert event.payload == {"author_id": "u1"}


def test_handler_registration_and_dispatch():
    seen: list[str] = []

    @consumer.handler(types.POST_CREATED)
    def on_post(event: consumer.Event) -> None:
        seen.append(event.id)

    consumer.dispatch(
        consumer.Event(id="e1", type=types.POST_CREATED, aggregate_type="post",
                       aggregate_id="p1", payload={})
    )
    assert seen == ["e1"]
    assert consumer.registered_event_types() == frozenset({types.POST_CREATED})


def test_dispatch_with_no_handler_is_noop():
    # No handler registered for this type → must not raise.
    consumer.dispatch(
        consumer.Event(id="e1", type=types.POST_LIKED, aggregate_type="post",
                       aggregate_id="p1", payload={})
    )


def test_dispatch_isolates_failing_handler():
    seen: list[str] = []

    @consumer.handler(types.POST_CREATED)
    def boom(event: consumer.Event) -> None:
        raise ValueError("handler bug")

    @consumer.handler(types.POST_CREATED)
    def ok(event: consumer.Event) -> None:
        seen.append(event.id)

    # Failing handler is swallowed; the healthy one still runs.
    consumer.dispatch(
        consumer.Event(id="e1", type=types.POST_CREATED, aggregate_type="post",
                       aggregate_id="p1", payload={})
    )
    assert seen == ["e1"]


def test_run_loop_reads_dispatches_and_acks(monkeypatch):
    from apps.events.tests.test_streams import FakeRedis

    fake = FakeRedis()
    monkeypatch.setattr(streams, "get_client", lambda: fake)

    seen: list[str] = []
    consumer.handler(types.POST_CREATED)(lambda e: seen.append(e.id))

    streams.publish(
        event_id="e1", event_type=types.POST_CREATED, aggregate_type="post",
        aggregate_id="p1", payload={}, client=fake,
    )

    handled = consumer.run(group="g1", consumer="c1", max_iterations=1, block_ms=0)

    assert handled == 1
    assert seen == ["e1"]
    assert fake.acked == ["1-0"]
