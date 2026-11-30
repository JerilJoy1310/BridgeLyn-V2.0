from django.urls import path

from .views import LinkAdminDetailView, LinkAdminView, LinkListView

app_name = "community"

urlpatterns = [
    path("links/", LinkListView.as_view(), name="links"),
    path("admin/links/", LinkAdminView.as_view(), name="admin-links"),
    path("admin/links/<uuid:id>/", LinkAdminDetailView.as_view(), name="admin-link-detail"),
]
