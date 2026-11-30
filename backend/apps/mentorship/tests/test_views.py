"""Mentorship API: availability, browse, booking, sessions, transitions."""
from __future__ import annotations

import pytest
from rest_framework.test import APIClient

from apps.mentorship.models import MentorSession, SessionStatus

from .conftest import next_local_slot

pytestmark = pytest.mark.django_db


@pytest.fixture
def mentor_client(mentor_user, mentor):
    c = APIClient()
    c.force_authenticate(user=mentor_user)
    return c


@pytest.fixture
def student_client(student_user):
    c = APIClient()
    c.force_authenticate(user=student_user)
    return c


# --- availability management (mentor) --------------------------------------

def test_mentor_creates_availability(mentor_client):
    resp = mentor_client.post(
        "/api/mentorship/availability/",
        {"weekday": 0, "start_time": "09:00", "end_time": "17:00", "timezone": "Asia/Kolkata"},
        format="json",
    )
    assert resp.status_code == 201
    assert resp.data["weekday"] == 0


def test_availability_rejects_end_before_start(mentor_client):
    resp = mentor_client.post(
        "/api/mentorship/availability/",
        {"weekday": 0, "start_time": "17:00", "end_time": "09:00"},
        format="json",
    )
    assert resp.status_code == 400


def test_student_cannot_create_availability(student_client):
    resp = student_client.post(
        "/api/mentorship/availability/",
        {"weekday": 0, "start_time": "09:00", "end_time": "17:00"},
        format="json",
    )
    assert resp.status_code == 403


# --- browse (student) ------------------------------------------------------

def test_browse_lists_accepting_mentors(student_client, mentor):
    resp = student_client.get("/api/mentorship/mentors/")
    assert resp.status_code == 200
    ids = [m["id"] for m in resp.data["results"]]
    assert str(mentor.id) in ids


def test_browse_filters_by_domain(student_client, mentor):
    resp = student_client.get("/api/mentorship/mentors/?domain=data_science")
    assert resp.status_code == 200
    assert resp.data["count"] == 0  # mentor is software_engineering


# --- booking (student) -----------------------------------------------------

def test_student_books_session(student_client, mentor, availability):
    slot = next_local_slot(1, 10, 0, "Asia/Kolkata")
    resp = student_client.post(
        "/api/mentorship/book/",
        {"mentor": str(mentor.id), "scheduled_start": slot.isoformat(), "topic": "Resume"},
        format="json",
    )
    assert resp.status_code == 201
    assert resp.data["status"] == SessionStatus.REQUESTED
    assert MentorSession.objects.count() == 1


def test_book_outside_availability_returns_409(student_client, mentor, availability):
    slot = next_local_slot(5, 10, 0, "Asia/Kolkata")  # Saturday
    resp = student_client.post(
        "/api/mentorship/book/",
        {"mentor": str(mentor.id), "scheduled_start": slot.isoformat(), "topic": "x"},
        format="json",
    )
    assert resp.status_code == 409
    assert "availability" in resp.data["detail"]


def test_mentor_cannot_book(mentor_client, mentor, availability):
    slot = next_local_slot(1, 10, 0, "Asia/Kolkata")
    resp = mentor_client.post(
        "/api/mentorship/book/",
        {"mentor": str(mentor.id), "scheduled_start": slot.isoformat(), "topic": "x"},
        format="json",
    )
    assert resp.status_code == 403


# --- session lists + transitions -------------------------------------------

def test_my_sessions_shows_both_parties(
    student_client, mentor_client, mentor, student_user, availability
):
    slot = next_local_slot(1, 10, 0, "Asia/Kolkata")
    student_client.post(
        "/api/mentorship/book/",
        {"mentor": str(mentor.id), "scheduled_start": slot.isoformat(), "topic": "x"},
        format="json",
    )
    assert student_client.get("/api/mentorship/sessions/").data["count"] == 1
    assert mentor_client.get("/api/mentorship/sessions/").data["count"] == 1


def test_mentor_confirms_then_completes(student_client, mentor_client, mentor, availability):
    slot = next_local_slot(1, 10, 0, "Asia/Kolkata")
    book = student_client.post(
        "/api/mentorship/book/",
        {"mentor": str(mentor.id), "scheduled_start": slot.isoformat(), "topic": "x"},
        format="json",
    )
    sid = book.data["id"]

    url = f"/api/mentorship/sessions/{sid}/transition/"
    confirm = mentor_client.post(url, {"action": "confirm"}, format="json")
    assert confirm.status_code == 200
    assert confirm.data["status"] == SessionStatus.CONFIRMED

    complete = mentor_client.post(url, {"action": "complete"}, format="json")
    assert complete.status_code == 200
    assert complete.data["status"] == SessionStatus.COMPLETED
    mentor.refresh_from_db()
    assert mentor.sessions_completed == 1


def test_student_cannot_confirm(student_client, mentor, availability):
    slot = next_local_slot(1, 10, 0, "Asia/Kolkata")
    book = student_client.post(
        "/api/mentorship/book/",
        {"mentor": str(mentor.id), "scheduled_start": slot.isoformat(), "topic": "x"},
        format="json",
    )
    sid = book.data["id"]
    resp = student_client.post(
        f"/api/mentorship/sessions/{sid}/transition/", {"action": "confirm"}, format="json"
    )
    assert resp.status_code == 409
    assert "mentor" in resp.data["detail"].lower()


def test_student_can_cancel(student_client, mentor, availability):
    slot = next_local_slot(1, 10, 0, "Asia/Kolkata")
    book = student_client.post(
        "/api/mentorship/book/",
        {"mentor": str(mentor.id), "scheduled_start": slot.isoformat(), "topic": "x"},
        format="json",
    )
    sid = book.data["id"]
    resp = student_client.post(
        f"/api/mentorship/sessions/{sid}/transition/",
        {"action": "cancel", "reason": "clash"},
        format="json",
    )
    assert resp.status_code == 200
    assert resp.data["status"] == SessionStatus.CANCELLED
