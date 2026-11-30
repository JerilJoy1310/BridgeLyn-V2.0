from django.urls import path

from .views import LeaderboardView, MyXPView

app_name = "gamification"

urlpatterns = [
    path("leaderboard/", LeaderboardView.as_view(), name="leaderboard"),
    path("me/", MyXPView.as_view(), name="me"),
]
