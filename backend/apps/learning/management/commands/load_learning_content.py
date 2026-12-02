from django.core.management.base import BaseCommand

from apps.learning.loader import load_library


class Command(BaseCommand):
    help = "Load or refresh the open-licence learning library (also runs after every migrate)."

    def handle(self, *args, **options):
        counts = load_library()
        self.stdout.write(self.style.SUCCESS(f"Learning library loaded: {counts}"))
