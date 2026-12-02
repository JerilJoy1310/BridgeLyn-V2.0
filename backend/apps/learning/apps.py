from django.apps import AppConfig


class LearningConfig(AppConfig):
    default_auto_field = "django.db.models.BigAutoField"
    name = "apps.learning"
    verbose_name = "Learn"

    def ready(self) -> None:
        # Keep the open-licence library in step with the code after every
        # migrate (deploys run migrate), so new paths ship with the release.
        from django.db.models.signals import post_migrate

        from .loader import load_after_migrate

        post_migrate.connect(load_after_migrate, sender=self)
