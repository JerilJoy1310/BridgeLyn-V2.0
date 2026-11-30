from django.urls import path

from .views import CandidateDetailView, TalentSearchView, WhoViewedMeView

app_name = "discovery"

urlpatterns = [
    path("candidates/", TalentSearchView.as_view(), name="candidates"),
    path("candidates/<uuid:user_id>/", CandidateDetailView.as_view(), name="candidate-detail"),
    path("profile-views/", WhoViewedMeView.as_view(), name="profile-views"),
]
