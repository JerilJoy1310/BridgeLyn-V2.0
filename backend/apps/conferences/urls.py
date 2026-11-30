from django.urls import path

from .views import (
    AttendeesView,
    EventListCreateView,
    MyEventsView,
    MyRegistrationsView,
    RegisterView,
)

app_name = "conferences"

urlpatterns = [
    path("", EventListCreateView.as_view(), name="events"),
    path("mine/", MyEventsView.as_view(), name="mine"),
    path("my-registrations/", MyRegistrationsView.as_view(), name="my-registrations"),
    path("<uuid:id>/register/", RegisterView.as_view(), name="register"),
    path("<uuid:id>/attendees/", AttendeesView.as_view(), name="attendees"),
]
