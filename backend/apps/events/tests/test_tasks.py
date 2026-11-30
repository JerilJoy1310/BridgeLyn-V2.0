"""The Celery task is a thin wrapper that delegates to the relay."""
from __future__ import annotations

from apps.events import tasks


def test_relay_task_delegates_to_relay(monkeypatch):
    captured = {}

    def fake_relay(batch_size=100):
        captured["batch"] = batch_size
        return 7

    monkeypatch.setattr(tasks, "relay_pending_events", fake_relay)
    # Call the underlying function directly (no broker needed).
    result = tasks.relay_outbox_events.run(batch_size=50)
    assert result == 7
    assert captured["batch"] == 50
