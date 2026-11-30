"""Student showcase models (Phase 3.5).

A public portfolio of projects a user wants to display. Owner manages their own;
published projects are publicly viewable by other authenticated users.
"""
from __future__ import annotations

import uuid

from django.conf import settings
from django.db import models


class ShowcaseProject(models.Model):
    """A single portfolio/project entry owned by a user."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    owner = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name="showcase_projects",
    )
    title = models.CharField(max_length=200)
    description = models.TextField(blank=True, default="")
    url = models.URLField(blank=True, default="")
    repo_url = models.URLField(blank=True, default="")
    tags = models.JSONField(default=list, blank=True)
    is_published = models.BooleanField(default=True)

    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        db_table = "showcase_project"
        ordering = ("-created_at",)
        indexes = [models.Index(fields=["owner", "-created_at"])]

    def __str__(self) -> str:
        return f"ShowcaseProject<{self.owner_id} {self.title!r}>"
