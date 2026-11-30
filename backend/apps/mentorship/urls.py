from django.urls import path

from .views import (
    BookSessionView,
    EndorseMentorView,
    MentorAvailabilityDetailView,
    MentorAvailabilityListCreateView,
    MentorAvailabilityPublicView,
    MentorBrowseListView,
    MentorEndorsementsListView,
    MentorReviewsListView,
    MySessionsView,
    SessionTransitionView,
    SubmitReviewView,
)

app_name = "mentorship"

urlpatterns = [
    # Mentor — manage own availability
    path("availability/", MentorAvailabilityListCreateView.as_view(), name="availability"),
    path(
        "availability/<uuid:id>/",
        MentorAvailabilityDetailView.as_view(),
        name="availability-detail",
    ),

    # Student — browse mentors + their open windows
    path("mentors/", MentorBrowseListView.as_view(), name="mentors"),
    path(
        "mentors/<uuid:mentor_id>/availability/",
        MentorAvailabilityPublicView.as_view(),
        name="mentor-availability",
    ),

    # Reviews + endorsements (F-MNT-06/07)
    path(
        "mentors/<uuid:mentor_id>/reviews/",
        MentorReviewsListView.as_view(),
        name="mentor-reviews",
    ),
    path(
        "mentors/<uuid:mentor_id>/endorse/",
        EndorseMentorView.as_view(),
        name="mentor-endorse",
    ),
    path(
        "mentors/<uuid:mentor_id>/endorsements/",
        MentorEndorsementsListView.as_view(),
        name="mentor-endorsements",
    ),

    # Booking + sessions
    path("book/", BookSessionView.as_view(), name="book"),
    path("sessions/", MySessionsView.as_view(), name="sessions"),
    path(
        "sessions/<uuid:id>/transition/",
        SessionTransitionView.as_view(),
        name="session-transition",
    ),
    path(
        "sessions/<uuid:id>/review/",
        SubmitReviewView.as_view(),
        name="session-review",
    ),
]
