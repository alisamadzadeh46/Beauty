from django.urls import include, path
from rest_framework_nested import routers as nested_routers
from rest_framework.routers import DefaultRouter

from .views import (
    AttributeViewSet,
    BrandViewSet,
    CategoryViewSet,
    ProductImageViewSet,
    ProductVariantViewSet,
    ProductViewSet,
    TagViewSet,
)

router = DefaultRouter()
router.register("categories", CategoryViewSet, basename="category")
router.register("brands", BrandViewSet, basename="brand")
router.register("tags", TagViewSet, basename="tag")
router.register("attributes", AttributeViewSet, basename="attribute")
router.register("products", ProductViewSet, basename="product")

products_router = nested_routers.NestedDefaultRouter(router, "products", lookup="product")
products_router.register("images", ProductImageViewSet, basename="product-images")
products_router.register("variants", ProductVariantViewSet, basename="product-variants")

urlpatterns = [
    path("", include(router.urls)),
    path("", include(products_router.urls)),
]
