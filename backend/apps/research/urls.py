from django.urls import path

from . import views

app_name = "research"

urlpatterns = [
    path("search/", views.SearchView.as_view(), name="search"),
    path("reading-list/", views.ReadingListView.as_view(), name="reading-list"),
    path("reading-list/<uuid:pk>/", views.ReadingListItemView.as_view(), name="reading-item"),
    path("profile/", views.ProfileView.as_view(), name="profile"),
    path("explain/", views.ExplainView.as_view(), name="explain"),
]
