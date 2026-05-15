from django.urls import path

from .views import ProductSearchView, SuggestView

urlpatterns = [
    path("", ProductSearchView.as_view(), name="search"),
    path("suggest/", SuggestView.as_view(), name="search-suggest"),
]
