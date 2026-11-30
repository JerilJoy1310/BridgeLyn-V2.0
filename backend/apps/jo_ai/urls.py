from django.urls import path

from .views import CareerRoadmapView, ResumeAdviceView, SkillGapView

app_name = "jo_ai"

urlpatterns = [
    path("roadmap/", CareerRoadmapView.as_view(), name="roadmap"),
    path("skill-gap/", SkillGapView.as_view(), name="skill-gap"),
    path("resume-advice/", ResumeAdviceView.as_view(), name="resume-advice"),
]
