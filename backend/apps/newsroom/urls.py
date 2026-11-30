from django.urls import path

from .views import GenerateView, NewsDetailView, NewsListView

app_name = "newsroom"

urlpatterns = [
    path("", NewsListView.as_view(), name="list"),
    path("generate/", GenerateView.as_view(), name="generate"),
    path("<uuid:id>/", NewsDetailView.as_view(), name="detail"),
]
