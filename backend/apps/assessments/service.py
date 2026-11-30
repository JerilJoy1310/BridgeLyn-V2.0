"""Big Five scoring (Phase 5).

Deterministic, no AI. Each trait sums its 4 items (reverse-keyed scored 6−r),
range 4–20, normalised to 0–100.
"""
from __future__ import annotations

from .items import ITEM_IDS, ITEMS, ITEMS_PER_TRAIT, RESPONSE_MAX, RESPONSE_MIN, TRAIT_LABELS
from .models import AssessmentResult


class AssessmentError(Exception):
    """Raised on incomplete or invalid responses."""


def score_responses(responses: dict[str, int]) -> dict[str, int]:
    """Map item-id → 1..5 responses to {trait: 0..100}. Raises on invalid input."""
    missing = ITEM_IDS - responses.keys()
    if missing:
        raise AssessmentError(f"Missing responses for {len(missing)} item(s).")

    totals: dict[str, int] = {t: 0 for t in TRAIT_LABELS}
    for item_id, _text, trait, reverse in ITEMS:
        raw = responses[item_id]
        if not isinstance(raw, int) or not (RESPONSE_MIN <= raw <= RESPONSE_MAX):
            raise AssessmentError(
                f"Response for {item_id!r} must be {RESPONSE_MIN}–{RESPONSE_MAX}."
            )
        totals[trait] += (RESPONSE_MIN + RESPONSE_MAX - raw) if reverse else raw

    lo = ITEMS_PER_TRAIT * RESPONSE_MIN  # 4
    span = ITEMS_PER_TRAIT * RESPONSE_MAX - lo  # 16
    return {trait: round((total - lo) / span * 100) for trait, total in totals.items()}


def submit_assessment(*, user, responses: dict[str, int]) -> AssessmentResult:
    """Score responses and persist a result for the user."""
    scores = score_responses(responses)
    return AssessmentResult.objects.create(user=user, scores=scores, responses=responses)
