from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import BannerViewSet, PageViewSet

router = DefaultRouter()
router.register("banners", BannerViewSet, basename="banner")
router.register("pages", PageViewSet, basename="page")

urlpatterns = [path("", include(router.urls))]
