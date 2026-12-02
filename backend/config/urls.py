"""Root URL configuration for Bridgelyn API."""
from django.contrib import admin
from django.urls import include, path
from drf_spectacular.views import (
    SpectacularAPIView,
    SpectacularRedocView,
    SpectacularSwaggerView,
)

from core.observability.health import liveness, readiness

urlpatterns = [
    # Health probes (ADR-016) — unauthenticated; mirror the AI satellite.
    path("healthz", liveness, name="healthz"),     # liveness — process up
    path("readyz", readiness, name="readyz"),       # readiness — deps reachable
    path("api/health/", liveness, name="health"),   # back-compat alias

    # Prometheus metrics (ADR-018) — /metrics. Restrict to internal scrapers at
    # the gateway; not meant to be publicly reachable in prod.
    path("", include("django_prometheus.urls")),

    # Django admin (super admin uses our own panel; kept for emergencies)
    path("django-admin/", admin.site.urls),

    # OpenAPI schema + docs
    path("api/schema/", SpectacularAPIView.as_view(), name="schema"),
    path(
        "api/schema/swagger-ui/",
        SpectacularSwaggerView.as_view(url_name="schema"),
        name="swagger-ui",
    ),
    path(
        "api/schema/redoc/",
        SpectacularRedocView.as_view(url_name="schema"),
        name="redoc",
    ),

    # App APIs
    path("api/auth/", include("apps.accounts.urls")),
    path("api/students/", include("apps.students.urls")),
    path("api/mentors/", include("apps.mentors.urls")),
    path("api/mentorship/", include("apps.mentorship.urls")),
    path("api/recruiters/", include("apps.recruiters.urls")),
    path("api/admin/", include("apps.admin_panel.urls")),
    path("api/jo/", include("apps.jo_ai.urls")),
    path("api/ats/", include("apps.ats.urls")),
    path("api/gamification/", include("apps.gamification.urls")),
    path("api/notifications/", include("apps.notifications.urls")),
    path("api/feed/", include("apps.feed.urls")),
    path("api/showcase/", include("apps.showcase.urls")),
    path("api/jobs/", include("apps.jobs.urls")),
    path("api/verification/", include("apps.verification.urls")),
    path("api/initiatives/", include("apps.initiatives.urls")),
    path("api/discovery/", include("apps.discovery.urls")),
    path("api/assessments/", include("apps.assessments.urls")),
    path("api/newsroom/", include("apps.newsroom.urls")),
    path("api/conferences/", include("apps.conferences.urls")),
    path("api/support/", include("apps.support.urls")),
    path("api/community/", include("apps.community.urls")),
    path("api/learn/", include("apps.learning.urls")),
    path("api/research/", include("apps.research.urls")),
]
