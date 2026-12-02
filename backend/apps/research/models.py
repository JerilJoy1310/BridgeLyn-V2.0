"""Research hub (ADR-029): a reading list and a research identity per person."""
from __future__ import annotations

import uuid

from django.conf import settings
from django.db import models


class ReadingStatus(models.TextChoices):
    TO_READ = "to_read", "To read"
    READING = "reading", "Reading"
    DONE = "done", "Done"


class ResearchProfile(models.Model):
    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="research_profile"
    )
    orcid = models.CharField(max_length=19, blank=True, default="")
    scholar_url = models.URLField(max_length=300, blank=True, default="")
    interests = models.JSONField(default=list, blank=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "research_profile"


class SavedPaper(models.Model):
    """A paper on someone's reading list, found through OpenAlex."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    user = models.ForeignKey(
        settings.AUTH_USER_MODEL, on_delete=models.CASCADE, related_name="saved_papers"
    )
    work_id = models.CharField(max_length=40)
    title = models.CharField(max_length=500)
    authors = models.JSONField(default=list, blank=True)
    year = models.PositiveSmallIntegerField(null=True, blank=True)
    venue = models.CharField(max_length=300, blank=True, default="")
    url = models.URLField(max_length=600, blank=True, default="")
    doi = models.CharField(max_length=200, blank=True, default="")
    is_oa = models.BooleanField(default=False)
    status = models.CharField(
        max_length=8, choices=ReadingStatus.choices, default=ReadingStatus.TO_READ
    )
    notes = models.TextField(blank=True, default="")
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "research_saved_paper"
        ordering = ("-created_at",)
        constraints = [
            models.UniqueConstraint(fields=["user", "work_id"], name="unique_saved_paper")
        ]

    def __str__(self) -> str:
        return self.title
