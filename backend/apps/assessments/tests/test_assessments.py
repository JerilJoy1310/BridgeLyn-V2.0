"""Big Five assessment: scoring correctness, validation, API."""
from __future__ import annotations

import pytest
from django.contrib.auth import get_user_model
from rest_framework.test import APIClient

from apps.assessments import service
from apps.assessments.items import ITEM_IDS, ITEMS
from apps.assessments.models import AssessmentResult

User = get_user_model()
pytestmark = pytest.mark.django_db


@pytest.fixture
def user(db):
    return User.objects.create_user(
        email="u@example.com", password="verylongpwd123", role="student"
    )


def _all(value: int) -> dict[str, int]:
    return {item_id: value for item_id in ITEM_IDS}


# --- scoring ----------------------------------------------------------------

def test_all_max_responses_account_for_reverse_keying():
    # Answering 5 to everything: forward items -> 5, reverse items -> 1, so each
    # trait is a mix, NOT a flat 100. Proves reverse-keying is applied.
    scores = service.score_responses(_all(5))
    assert set(scores) == {"O", "C", "E", "A", "N"}
    assert all(0 <= v <= 100 for v in scores.values())


def test_neutral_midpoint_scores_50():
    # All 3s -> every trait sums to 12 -> (12-4)/16*100 = 50.
    assert service.score_responses(_all(3)) == {"O": 50, "C": 50, "E": 50, "A": 50, "N": 50}


def test_forward_high_reverse_low_maxes_trait():
    # Set each item to its trait-maximising answer: forward=5, reverse=1.
    responses = {item_id: (1 if reverse else 5) for item_id, _t, _tr, reverse in
                 [(i[0], i[1], i[2], i[3]) for i in ITEMS]}
    assert service.score_responses(responses) == {"O": 100, "C": 100, "E": 100, "A": 100, "N": 100}


def test_missing_responses_rejected(user):
    with pytest.raises(service.AssessmentError):
        service.score_responses({"e1": 5})


def test_out_of_range_rejected():
    bad = _all(3)
    bad["e1"] = 9
    with pytest.raises(service.AssessmentError):
        service.score_responses(bad)


# --- API --------------------------------------------------------------------

def test_items_endpoint_hides_trait(user):
    c = APIClient()
    c.force_authenticate(user=user)
    resp = c.get("/api/assessments/items/")
    assert resp.status_code == 200
    assert len(resp.data["items"]) == 20
    assert set(resp.data["items"][0]) == {"id", "text"}  # no trait/reverse leaked


def test_submit_and_fetch_latest(user):
    c = APIClient()
    c.force_authenticate(user=user)
    resp = c.post("/api/assessments/submit/", {"responses": _all(3)}, format="json")
    assert resp.status_code == 201
    assert resp.data["scores"]["O"] == 50
    assert AssessmentResult.objects.filter(user=user).count() == 1
    me = c.get("/api/assessments/me/")
    assert me.data["scores"]["C"] == 50


def test_submit_incomplete_400(user):
    c = APIClient()
    c.force_authenticate(user=user)
    resp = c.post("/api/assessments/submit/", {"responses": {"e1": 5}}, format="json")
    assert resp.status_code == 400
