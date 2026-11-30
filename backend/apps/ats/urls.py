from django.urls import path

from .views import ResumeAnalyseView, ResumeAnalysisListView

app_name = "ats"

urlpatterns = [
    path("analyse/", ResumeAnalyseView.as_view(), name="analyse"),
    path("analyses/", ResumeAnalysisListView.as_view(), name="analyses"),
]
