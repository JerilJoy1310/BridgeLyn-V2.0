from django.urls import path

from .views import FeedListCreateView, LikeToggleView, RepostView

app_name = "feed"

urlpatterns = [
    path("posts/", FeedListCreateView.as_view(), name="posts"),
    path("posts/<uuid:id>/like/", LikeToggleView.as_view(), name="like"),
    path("posts/<uuid:id>/repost/", RepostView.as_view(), name="repost"),
]
