"""Stream transport wrappers — exercised against a fake Redis client."""
from __future__ import annotations

import redis

from apps.events import streams


class FakeRedis:
    """Minimal in-memory stand-in for the Redis Streams commands we use."""

    def __init__(self) -> None:
        self.entries: list[tuple[str, dict]] = []
        self.groups: set[str] = set()
        self.acked: list[str] = []
        self._seq = 0

    def xadd(self, stream, fields, maxlen=None, approximate=True):
        self._seq += 1
        msg_id = f"{self._seq}-0"
        self.entries.append((msg_id, dict(fields)))
        return msg_id

    def xgroup_create(self, stream, group, id="$", mkstream=False):
        if group in self.groups:
            raise redis.ResponseError("BUSYGROUP Consumer Group name already exists")
        self.groups.add(group)

    def xreadgroup(self, group, consumer, streams_map, count=10, block=0):
        if not self.entries:
            return []
        batch = self.entries[:count]
        self.entries = self.entries[count:]
        return [("bridgelyn:events", batch)]

    def xack(self, stream, group, msg_id):
        self.acked.append(msg_id)


def test_publish_serializes_payload_as_json():
    fake = FakeRedis()
    msg_id = streams.publish(
        event_id="e1",
        event_type="post.created",
        aggregate_type="post",
        aggregate_id="p1",
        payload={"author_id": "u1"},
        client=fake,
    )
    assert msg_id == "1-0"
    _id, fields = fake.entries[0]
    assert fields["event_id"] == "e1"
    assert fields["data"] == '{"author_id":"u1"}'


def test_ensure_group_is_idempotent():
    fake = FakeRedis()
    streams.ensure_group("g1", client=fake)
    streams.ensure_group("g1", client=fake)  # BUSYGROUP swallowed
    assert fake.groups == {"g1"}


def test_read_group_returns_message_tuples():
    fake = FakeRedis()
    streams.publish(
        event_id="e1", event_type="post.created", aggregate_type="post",
        aggregate_id="p1", payload={}, client=fake,
    )
    out = streams.read_group("g1", "c1", client=fake)
    assert len(out) == 1
    msg_id, fields = out[0]
    assert msg_id == "1-0"
    assert fields["event_type"] == "post.created"


def test_read_group_empty_on_no_messages():
    assert streams.read_group("g1", "c1", client=FakeRedis()) == []


def test_decode_payload_roundtrip_and_garbage():
    assert streams.decode_payload({"data": '{"a":1}'}) == {"a": 1}
    assert streams.decode_payload({"data": "not-json"}) == {}
    assert streams.decode_payload({}) == {}
