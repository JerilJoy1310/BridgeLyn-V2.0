"""Community links (Phase 6) — a curated, admin-managed link directory."""
from __future__ import annotations

import uuid

from django.db import models


class LinkCategory(models.TextChoices):
    LEARNING = "learning", "Learning"
    COMMUNITY = "community", "Community"
    TOOLS = "tools", "Tools"
    CAREERS = "careers", "Careers"


class CommunityLink(models.Model):
    """A curated external resource shown in the community directory."""

    id = models.UUIDField(primary_key=True, default=uuid.uuid4, editable=False)
    title = models.CharField(max_length=160)
    url = models.URLField()
    description = models.CharField(max_length=300, blank=True, default="")
    category = models.CharField(
        max_length=12, choices=LinkCategory.choices, default=LinkCategory.LEARNING, db_index=True
    )
    is_active = models.BooleanField(default=True)
    created_at = models.DateTimeField(auto_now_add=True)

    class Meta:
        db_table = "community_link"
        ordering = ("category", "title")

    def __str__(self) -> str:
        return f"CommunityLink<{self.title}>"
