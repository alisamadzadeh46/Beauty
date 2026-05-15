from django.urls import include, path
from rest_framework.routers import DefaultRouter
from rest_framework_nested import routers as nested_routers

from .views import StorySlideViewSet, StoryViewSet

router = DefaultRouter()
router.register("", StoryViewSet, basename="story")

stories_router = nested_routers.NestedDefaultRouter(router, "", lookup="story")
stories_router.register("slides", StorySlideViewSet, basename="story-slide")

urlpatterns = [
    path("", include(router.urls)),
    path("", include(stories_router.urls)),
]
