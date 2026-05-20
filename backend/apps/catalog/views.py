from django.db.models import Prefetch
from rest_framework import permissions, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.common.cache import CachedReadMixin
from apps.common.permissions import IsAdminOrReadOnly

from .filters import ProductFilter
from .models import (
    Attribute,
    Brand,
    Category,
    Product,
    ProductImage,
    ProductVariant,
    Tag,
)
from .serializers import (
    AttributeSerializer,
    BrandSerializer,
    CategorySerializer,
    ProductDetailSerializer,
    ProductImageSerializer,
    ProductListSerializer,
    ProductVariantSerializer,
    ProductWriteSerializer,
    TagSerializer,
)


class CategoryViewSet(CachedReadMixin, viewsets.ModelViewSet):
    queryset = Category.objects.filter(is_active=True)
    serializer_class = CategorySerializer
    lookup_field = "slug"
    permission_classes = [IsAdminOrReadOnly]
    cache_prefix = "catalog:category"
    cache_timeout = 60 * 10  # categories barely change

    @action(detail=False)
    def tree(self, request):
        def build():
            roots = Category.objects.filter(parent__isnull=True, is_active=True)
            return Response(CategorySerializer(roots, many=True).data)
        return self.cache_action(request, "tree", build)


class BrandViewSet(CachedReadMixin, viewsets.ModelViewSet):
    queryset = Brand.objects.all()
    serializer_class = BrandSerializer
    lookup_field = "slug"
    permission_classes = [IsAdminOrReadOnly]
    filterset_fields = ["is_featured"]
    search_fields = ["name"]
    ordering_fields = ["name", "created_at"]
    cache_prefix = "catalog:brand"
    cache_timeout = 60 * 10


class TagViewSet(CachedReadMixin, viewsets.ModelViewSet):
    queryset = Tag.objects.all()
    serializer_class = TagSerializer
    lookup_field = "slug"
    permission_classes = [IsAdminOrReadOnly]
    cache_prefix = "catalog:tag"


class AttributeViewSet(CachedReadMixin, viewsets.ModelViewSet):
    queryset = Attribute.objects.prefetch_related("values")
    serializer_class = AttributeSerializer
    permission_classes = [IsAdminOrReadOnly]
    cache_prefix = "catalog:attribute"


class ProductViewSet(CachedReadMixin, viewsets.ModelViewSet):
    queryset = Product.objects.all()
    permission_classes = [IsAdminOrReadOnly]
    lookup_field = "slug"
    filterset_class = ProductFilter
    search_fields = ["name", "short_description", "description", "brand__name"]
    ordering_fields = ["created_at", "published_at", "rating_avg", "rating_count", "name"]
    ordering = ["-created_at"]
    cache_prefix = "catalog:product"

    def get_queryset(self):
        qs = Product.objects.select_related("brand", "category").prefetch_related(
            "tags",
            "images",
            Prefetch("variants", queryset=ProductVariant.objects.filter(is_active=True)),
        )
        if not (self.request.user.is_authenticated and self.request.user.is_staff):
            qs = qs.filter(status=Product.Status.ACTIVE)
        return qs

    def get_serializer_class(self):
        if self.action == "list":
            return ProductListSerializer
        if self.action in {"create", "update", "partial_update"}:
            return ProductWriteSerializer
        return ProductDetailSerializer

    @action(detail=False)
    def featured(self, request):
        def build():
            qs = self.get_queryset().filter(is_featured=True)[:12]
            page = self.paginate_queryset(qs)
            serializer = ProductListSerializer(page or qs, many=True)
            return self.get_paginated_response(serializer.data) if page else Response(serializer.data)
        return self.cache_action(request, "featured", build)

    @action(detail=False)
    def best_sellers(self, request):
        def build():
            qs = self.get_queryset().order_by("-rating_count")[:12]
            return Response(ProductListSerializer(qs, many=True).data)
        return self.cache_action(request, "best_sellers", build)

    @action(detail=False)
    def on_sale(self, request):
        def build():
            from django.db.models import F
            qs = self.get_queryset().filter(
                variants__compare_at_price__isnull=False,
                variants__compare_at_price__gt=F("variants__price"),
            ).distinct()[:12]
            return Response(ProductListSerializer(qs, many=True).data)
        return self.cache_action(request, "on_sale", build)


class ProductImageViewSet(viewsets.ModelViewSet):
    serializer_class = ProductImageSerializer
    permission_classes = [permissions.IsAdminUser]

    def get_queryset(self):
        return ProductImage.objects.filter(product_id=self.kwargs["product_pk"])

    def perform_create(self, serializer):
        serializer.save(product_id=self.kwargs["product_pk"])


class ProductVariantViewSet(viewsets.ModelViewSet):
    serializer_class = ProductVariantSerializer
    permission_classes = [permissions.IsAdminUser]

    def get_queryset(self):
        return ProductVariant.objects.filter(product_id=self.kwargs["product_pk"])

    def perform_create(self, serializer):
        serializer.save(product_id=self.kwargs["product_pk"])
