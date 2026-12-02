from django.urls import path

from . import views

app_name = "learning"

urlpatterns = [
    path("home/", views.LearnHomeView.as_view(), name="home"),
    path("paths/", views.PathListView.as_view(), name="paths"),
    path("paths/<slug:slug>/", views.PathDetailView.as_view(), name="path"),
    path("paths/<slug:slug>/enroll/", views.EnrollView.as_view(), name="enroll"),
    path("concepts/<slug:slug>/", views.ConceptDetailView.as_view(), name="concept"),
    path("concepts/<slug:slug>/check/", views.ConceptCheckView.as_view(), name="check"),
    path("concepts/<slug:slug>/ask/", views.ConceptAskView.as_view(), name="ask"),
    path("concepts/<slug:slug>/translate/", views.ConceptTranslateView.as_view(), name="translate"),
    path("challenges/<slug:slug>/submit/", views.ChallengeSubmitView.as_view(), name="challenge"),
    path("reviews/", views.ReviewQueueView.as_view(), name="reviews"),
    path("reviews/<uuid:card_id>/", views.ReviewAnswerView.as_view(), name="review-answer"),
    path("readiness/", views.ReadinessView.as_view(), name="readiness"),
    path("projects/reviews/", views.ProjectReviewQueueView.as_view(), name="project-reviews"),
    path(
        "projects/reviews/<uuid:submission_id>/",
        views.ProjectReviewView.as_view(),
        name="project-review",
    ),
    path("lab/", views.LabView.as_view(), name="lab"),
    path("lab/<slug:slug>/complete/", views.LabCompleteView.as_view(), name="lab-complete"),
    path("certificates/", views.CertificateListView.as_view(), name="certificates"),
    path(
        "certificates/<str:code>/",
        views.CertificateVerifyView.as_view(),
        name="certificate",
    ),
]
