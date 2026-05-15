from django.urls import include, path
from rest_framework.routers import DefaultRouter

from .views import OrderAdminViewSet, OrderViewSet

router = DefaultRouter()
router.register("admin", OrderAdminViewSet, basename="order-admin")
router.register("", OrderViewSet, basename="order")

urlpatterns = [path("", include(router.urls))]
