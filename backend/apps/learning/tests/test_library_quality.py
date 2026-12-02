"""The library is fair to learners: answers can't be guessed by position, and
paths are recommended for the roles they really fit."""
from __future__ import annotations

from collections import Counter

import pytest

from apps.learning import service
from apps.learning.content import PATHS
from apps.learning.loader import _placed, load_library
from apps.learning.models import Concept, LearningPath

pytestmark = pytest.mark.django_db


@pytest.fixture
def library(db):
    return load_library()


def test_right_answers_keep_their_text_but_not_their_position(library):
    positions: Counter[int] = Counter()
    four_option = 0
    for path in PATHS:
        for module in path["modules"]:
            for spec in module["concepts"]:
                stored = list(Concept.objects.get(slug=spec["slug"]).questions.order_by("order"))
                for question, qspec in zip(stored, spec["questions"], strict=True):
                    assert question.options[question.answer] == qspec["options"][qspec["answer"]]
                    assert sorted(question.options) == sorted(qspec["options"])
                    if len(question.options) == 4:
                        four_option += 1
                        positions[question.answer] += 1
    # No single position holds the right answer much more than its fair share.
    assert four_option > 500
    assert max(positions.values()) / four_option < 0.35, positions


def test_answer_placement_is_stable():
    options = ["a", "b", "c", "d"]
    first = _placed(options, 1, "some-concept:2")
    assert first == _placed(options, 1, "some-concept:2")
    assert first[0][first[1]] == "b"


@pytest.mark.parametrize(
    ("slug", "role", "matches"),
    [
        ("java-programming", "Java Developer", True),
        ("java-programming", "JavaScript developer", False),
        ("javascript-node", "MERN stack developer", True),
        ("data-analyst", "Mobile app developer", False),
        ("ai-ml-engineer", "HTML developer", False),
        ("ai-ml-engineer", "ML engineer", True),
        ("cybersecurity", "Cybersecurity analyst", True),
        ("cybersecurity", "Ethical hacker", True),
        ("ui-ux-design", "UI/UX designer", True),
        ("embedded-iot", "Firmware engineer", True),
        ("software-testing", "Automation tester", True),
    ],
)
def test_paths_match_roles_by_whole_words(library, slug, role, matches):
    path = LearningPath.objects.get(slug=slug)
    assert bool(service.path_matches_roles(path, [role])) is matches
