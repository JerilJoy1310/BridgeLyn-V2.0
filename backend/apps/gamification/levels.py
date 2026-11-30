"""XP → level mapping (Phase 3.5, gamification).

Cumulative XP thresholds: index *i* is the minimum total XP to reach level
``i + 1``. Kept as a simple table (not a formula) so the curve is easy to tune
and read. ``level_for_xp`` is pure + cheap so it can run on every award.
"""
from __future__ import annotations

from typing import Final

# Minimum cumulative XP for each level (level 1 starts at 0).
LEVEL_THRESHOLDS: Final[tuple[int, ...]] = (0, 100, 250, 500, 1000, 1800, 3000, 5000)


def level_for_xp(xp: int) -> int:
    """Return the 1-based level for a given total XP."""
    level = 1
    for index, threshold in enumerate(LEVEL_THRESHOLDS):
        if xp >= threshold:
            level = index + 1
    return level


def xp_to_next_level(xp: int) -> int | None:
    """XP remaining to the next level, or None if already at the max level."""
    current = level_for_xp(xp)
    if current >= len(LEVEL_THRESHOLDS):
        return None
    return LEVEL_THRESHOLDS[current] - xp
