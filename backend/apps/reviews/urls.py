from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import ReviewAdminViewSet, ReviewViewSet

router = DefaultRouter()
router.register("admin", ReviewAdminViewSet, basename="review-admin")
router.register("", ReviewViewSet, basename="review")

urlpatterns = [path("", include(router.urls))]
