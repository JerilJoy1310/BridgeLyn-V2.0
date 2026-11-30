"""Run a core-side event-bus consumer loop.

Usage::

    python manage.py run_event_consumer --group gamification --consumer worker-1

Importing ``apps.events.handlers`` (if present) registers handlers via the
``@handler`` decorator before the loop starts. The loop blocks indefinitely;
stop it with SIGINT/SIGTERM.
"""
from __future__ import annotations

import importlib
import socket

from django.core.management.base import BaseCommand

from apps.events import consumer


class Command(BaseCommand):
    help = "Run an event-bus consumer group loop (reads, dispatches, acks)."

    def add_arguments(self, parser) -> None:
        parser.add_argument("--group", required=True, help="Consumer group name")
        parser.add_argument(
            "--consumer",
            default=socket.gethostname(),
            help="Consumer name within the group (default: hostname)",
        )
        parser.add_argument("--block-ms", type=int, default=5000)
        parser.add_argument("--batch", type=int, default=10)

    def handle(self, *args, **options) -> None:
        # Load handler registrations if the app provides them.
        try:
            importlib.import_module("apps.events.handlers")
        except ModuleNotFoundError:
            pass

        group = options["group"]
        name = options["consumer"]
        self.stdout.write(
            self.style.SUCCESS(
                f"Starting consumer '{name}' in group '{group}' "
                f"(handlers: {sorted(consumer.registered_event_types()) or 'none'})"
            )
        )
        try:
            consumer.run(
                group=group,
                consumer=name,
                block_ms=options["block_ms"],
                batch=options["batch"],
            )
        except KeyboardInterrupt:
            self.stdout.write(self.style.WARNING("\nConsumer stopped."))
