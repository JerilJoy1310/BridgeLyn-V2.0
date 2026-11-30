"""Big Five (OCEAN) item bank — Mini-IPIP (Phase 5).

The 20-item Mini-IPIP (Donnellan, Oswald, Baird & Lucas, 2006) drawn from the
International Personality Item Pool — public domain. 4 items per trait, each
rated 1–5 (strongly disagree → strongly agree); reverse-keyed items are scored
``6 - response``.
"""
from __future__ import annotations

from typing import Final

# trait codes (single-letter OCEAN codes are intentional)
O, C, E, A, N = "O", "C", "E", "A", "N"  # noqa: E741

TRAIT_LABELS: Final[dict[str, str]] = {
    O: "Openness",
    C: "Conscientiousness",
    E: "Extraversion",
    A: "Agreeableness",
    N: "Neuroticism",
}

# (id, text, trait, reverse-keyed)
ITEMS: Final[tuple[tuple[str, str, str, bool], ...]] = (
    ("e1", "I am the life of the party.", E, False),
    ("a1", "I sympathize with others' feelings.", A, False),
    ("c1", "I get chores done right away.", C, False),
    ("n1", "I have frequent mood swings.", N, False),
    ("o1", "I have a vivid imagination.", O, False),
    ("e2", "I don't talk a lot.", E, True),
    ("a2", "I am not interested in other people's problems.", A, True),
    ("c2", "I often forget to put things back in their proper place.", C, True),
    ("n2", "I am relaxed most of the time.", N, True),
    ("o2", "I am not interested in abstract ideas.", O, True),
    ("e3", "I talk to a lot of different people at parties.", E, False),
    ("a3", "I feel others' emotions.", A, False),
    ("c3", "I like order.", C, False),
    ("n3", "I get upset easily.", N, False),
    ("o3", "I have difficulty understanding abstract ideas.", O, True),
    ("e4", "I keep in the background.", E, True),
    ("a4", "I am not really interested in others.", A, True),
    ("c4", "I make a mess of things.", C, True),
    ("n4", "I seldom feel blue.", N, True),
    ("o4", "I do not have a good imagination.", O, True),
)

ITEM_IDS: Final[frozenset[str]] = frozenset(item[0] for item in ITEMS)
ITEMS_PER_TRAIT: Final[int] = 4
RESPONSE_MIN: Final[int] = 1
RESPONSE_MAX: Final[int] = 5


def public_items() -> list[dict]:
    """Questionnaire items for the client — trait/reverse hidden to avoid bias."""
    return [{"id": item[0], "text": item[1]} for item in ITEMS]
