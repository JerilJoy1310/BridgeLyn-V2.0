from django.urls import path

from .views import ItemsView, MyResultView, SubmitView

app_name = "assessments"

urlpatterns = [
    path("items/", ItemsView.as_view(), name="items"),
    path("submit/", SubmitView.as_view(), name="submit"),
    path("me/", MyResultView.as_view(), name="me"),
]
