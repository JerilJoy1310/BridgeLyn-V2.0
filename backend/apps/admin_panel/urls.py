from django.urls import path

from .views import (
    AcceptInviteView,
    IssueInviteView,
    MentorReviewView,
    MentorVerificationQueueView,
)

app_name = "admin_panel"

urlpatterns = [
    path("invites/", IssueInviteView.as_view(), name="invite-issue"),
    path("invites/accept/", AcceptInviteView.as_view(), name="invite-accept"),
    path("mentors/queue/", MentorVerificationQueueView.as_view(), name="mentor-queue"),
    path(
        "mentors/<uuid:application_id>/decision/",
        MentorReviewView.as_view(),
        name="mentor-decision",
    ),
]
