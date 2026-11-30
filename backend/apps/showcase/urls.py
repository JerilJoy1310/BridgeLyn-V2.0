from django.urls import path

from .views import MyProjectsView, ProjectDetailView, PublicProjectsView

app_name = "showcase"

urlpatterns = [
    path("projects/", MyProjectsView.as_view(), name="projects"),
    path("projects/<uuid:id>/", ProjectDetailView.as_view(), name="project-detail"),
    path("public/", PublicProjectsView.as_view(), name="public"),
]
