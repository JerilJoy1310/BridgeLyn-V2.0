"""Research hub (ADR-029): OpenAlex search, reading list, research identity."""
from __future__ import annotations

import pytest
import requests
from django.contrib.auth import get_user_model
from django.core.cache import cache
from rest_framework.test import APIClient

from apps.research import service

User = get_user_model()
pytestmark = pytest.mark.django_db

WORK = {
    "id": "https://openalex.org/W123",
    "display_name": "Spaced repetition and long-term retention",
    "publication_year": 2021,
    "authorships": [{"author": {"display_name": f"Author {i}"}} for i in range(7)],
    "primary_location": {"source": {"display_name": "Journal of Learning"}, "landing_page_url": "https://example.org/p"},
    "open_access": {"is_oa": True, "oa_url": "https://example.org/p.pdf"},
    "cited_by_count": 42,
    "doi": "https://doi.org/10.1/abc",
    "abstract_inverted_index": {"Spacing": [0], "improves": [1], "recall.": [2]},
    "primary_topic": {"display_name": "Educational psychology"},
}


class FakeResponse:
    def __init__(self, payload, status=200):
        self.payload = payload
        self.status = status

    def raise_for_status(self):
        if self.status >= 400:
            raise requests.HTTPError(str(self.status))

    def json(self):
        return self.payload


@pytest.fixture(autouse=True)
def _clear_cache():
    cache.clear()


@pytest.fixture
def reader(db):
    return User.objects.create_user(email="reader@example.com", password="verylongpwd123", role="student")


def _client(user):
    client = APIClient()
    client.force_authenticate(user=user)
    return client


def test_orcid_check_digit():
    assert service.orcid_is_valid("0000-0002-1825-0097")
    assert not service.orcid_is_valid("0000-0002-1825-0098")
    assert not service.orcid_is_valid("1234")


def test_search_parses_openalex(reader, monkeypatch):
    calls = []

    def fake_get(url, params, timeout):
        calls.append(params)
        return FakeResponse({"meta": {"count": 1}, "results": [WORK]})

    monkeypatch.setattr(service.requests, "get", fake_get)
    data = _client(reader).get("/api/research/search/?q=spaced+repetition&oa=1&from_year=2020").json()
    paper = data["results"][0]
    assert data["count"] == 1
    assert paper["work_id"] == "W123" and paper["is_oa"] and paper["url"].endswith(".pdf")
    assert paper["authors"] == [f"Author {i}" for i in range(5)] and paper["more_authors"] == 2
    assert paper["abstract"] == "Spacing improves recall."
    assert paper["saved"] is False
    assert calls[0]["filter"] == "is_oa:true,from_publication_date:2020-01-01"
    # A second identical search is served from the cache.
    _client(reader).get("/api/research/search/?q=spaced+repetition&oa=1&from_year=2020")
    assert len(calls) == 1


def test_search_reports_when_openalex_is_down(reader, monkeypatch):
    def boom(*args, **kwargs):
        raise requests.ConnectionError("down")

    monkeypatch.setattr(service.requests, "get", boom)
    resp = _client(reader).get("/api/research/search/?q=anything")
    assert resp.status_code == 503


def test_short_queries_return_nothing(reader):
    assert _client(reader).get("/api/research/search/?q=a").json()["results"] == []


def test_reading_list_crud_and_privacy(reader):
    client = _client(reader)
    body = {"work_id": "W123", "title": "Spaced repetition", "authors": ["A"], "year": 2021, "is_oa": True}
    created = client.post("/api/research/reading-list/", body, format="json")
    assert created.status_code == 201
    assert client.post("/api/research/reading-list/", body, format="json").status_code == 409
    paper_id = created.json()["id"]
    updated = client.patch(f"/api/research/reading-list/{paper_id}/", {"status": "reading", "notes": "Key for my study"}, format="json")
    assert updated.json()["status"] == "reading"

    other = User.objects.create_user(email="other@example.com", password="verylongpwd123", role="student")
    assert _client(other).get(f"/api/research/reading-list/{paper_id}/").status_code == 404
    assert len(client.get("/api/research/reading-list/").json()) == 1
    assert client.delete(f"/api/research/reading-list/{paper_id}/").status_code == 204


def test_research_profile_validates_identity_links(reader):
    client = _client(reader)
    assert client.get("/api/research/profile/").json()["orcid"] == ""
    ok = client.patch("/api/research/profile/", {"orcid": "https://orcid.org/0000-0002-1825-0097", "interests": ["learning science"]}, format="json")
    assert ok.status_code == 200 and ok.json()["orcid"] == "0000-0002-1825-0097"
    assert client.patch("/api/research/profile/", {"orcid": "0000-0002-1825-0098"}, format="json").status_code == 400
    assert client.patch("/api/research/profile/", {"scholar_url": "https://example.com/me"}, format="json").status_code == 400


def test_explain_paper_falls_back_to_the_abstract(reader):
    data = _client(reader).post(
        "/api/research/explain/",
        {"title": "Spaced repetition", "abstract": "Spacing improves recall. It works across ages. More text."},
        format="json",
    ).json()
    assert data["summary"]


def test_research_collaborations_use_the_projects_hub(reader):
    client = _client(reader)
    client.post("/api/initiatives/", {"title": "Study on spaced review", "kind": "research"}, format="json")
    client.post("/api/initiatives/", {"title": "Campus app", "kind": "project"}, format="json")
    research = client.get("/api/initiatives/?kind=research").json()
    assert [i["title"] for i in research["results"]] == ["Study on spaced review"]
