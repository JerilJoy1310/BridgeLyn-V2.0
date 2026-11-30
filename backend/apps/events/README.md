# `apps.events` — Event bus (ADR-014)

Transactional **outbox** in the core + **Redis Streams** transport. This is the
backbone the Phase 3.5 satellites (Feed, Notifications) and in-core consumers
(Gamification) subscribe to. Delivery is **at-least-once**; consumers must be
idempotent.

## Flow

```
domain code ──publish_event()──► OutboxEvent (PENDING, same txn as the write)
                                      │
                  on_commit nudge ────┤  + periodic beat (safety net)
                                      ▼
                          relay_pending_events()  ──XADD──► Redis Stream
                                      │                     (bridgelyn:events)
                                 mark PUBLISHED                   │
                                                          XREADGROUP (per group)
                                                                 ▼
                                                    consumer.dispatch() ──► handlers
                                                                 │
                                                               XACK
```

Why an outbox: the event row commits **atomically** with the business write, so
no event is lost on a crash between "save" and "publish", and none is emitted
for a rolled-back transaction.

## Emitting an event

```python
from django.db import transaction
from apps.events import publisher, types

with transaction.atomic():
    post = Post.objects.create(...)
    publisher.publish_event(
        event_type=types.POST_CREATED,   # must be registered in types.py
        aggregate_type="post",
        aggregate_id=str(post.id),
        payload={"author_id": str(post.author_id)},
    )
```

Add new event types to `types.py` (and `KNOWN_EVENT_TYPES`) — the publisher
rejects unregistered types so typos fail fast.

## Consuming events (in-core handlers)

```python
# apps/events/handlers.py  (auto-imported by the run_event_consumer command)
from apps.events import consumer, types

@consumer.handler(types.SESSION_ATTENDED)
def award_xp(event: consumer.Event) -> None:
    ...  # idempotent — dedupe on event.id
```

Run a consumer group:

```bash
python manage.py run_event_consumer --group gamification --consumer worker-1
```

Consumer groups read with `>` (only messages added **after** the group was
created at the stream tail). Long-running consumers create their group on start,
so they never miss live events; they do **not** replay history.

## Running the relay

* **On-commit nudge** — `publish_event` schedules `relay_outbox_events.delay()`
  on commit for low latency (happy path).
* **Periodic beat** — `CELERY_BEAT_SCHEDULE["relay-outbox-events"]` every
  `EVENT_RELAY_INTERVAL_SECONDS` is the safety net if the broker was down.

Both call `relay.relay_pending_events()`, which locks rows with
`select_for_update(skip_locked=True)` so multiple relay workers never
double-publish a row.

## Settings (see `.env.example`)

| Setting | Default | Meaning |
|---|---|---|
| `EVENT_BUS_URL` | `redis://localhost:6379/3` | dedicated Redis DB for the bus |
| `EVENT_BUS_STREAM` | `bridgelyn:events` | the single stream key |
| `EVENT_BUS_MAXLEN` | `100000` | approximate stream cap (oldest trimmed) |
| `EVENT_OUTBOX_MAX_ATTEMPTS` | `5` | relay parks a row as `FAILED` after N tries |
| `EVENT_RELAY_INTERVAL_SECONDS` | `10` | periodic relay beat interval |

## Satellites

FastAPI satellites run their **own** consumers against the same stream — they
only need the Redis URL, stream name, a group name, and the message schema
(`event_id`, `event_type`, `aggregate_type`, `aggregate_id`, `data` JSON). They
do not import this Django app.
