from django.urls import path

from .views import (
    ExpressInterestView,
    InitiativeInterestsView,
    InitiativeListCreateView,
    MyInitiativesView,
)

app_name = "initiatives"

urlpatterns = [
    path("", InitiativeListCreateView.as_view(), name="initiatives"),
    path("mine/", MyInitiativesView.as_view(), name="mine"),
    path("<uuid:id>/interest/", ExpressInterestView.as_view(), name="interest"),
    path("<uuid:id>/interests/", InitiativeInterestsView.as_view(), name="interests"),
]
