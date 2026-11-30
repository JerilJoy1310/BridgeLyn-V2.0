from django.urls import path

from .views import (
    CareerRoadmapListView,
    CareerRoadmapView,
    LatestCareerRoadmapView,
    ResumeAdviceView,
    SkillGapView,
)

app_name = "jo_ai"

urlpatterns = [
    path("roadmap/", CareerRoadmapView.as_view(), name="roadmap"),
    path("roadmaps/", CareerRoadmapListView.as_view(), name="roadmaps"),
    path("roadmaps/latest/", LatestCareerRoadmapView.as_view(), name="roadmap-latest"),
    path("skill-gap/", SkillGapView.as_view(), name="skill-gap"),
    path("resume-advice/", ResumeAdviceView.as_view(), name="resume-advice"),
]
