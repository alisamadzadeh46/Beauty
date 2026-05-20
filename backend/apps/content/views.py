from django.db.models import Q
from django.utils import timezone
from rest_framework import viewsets

from apps.common.cache import CachedReadMixin
from apps.common.permissions import IsAdminOrReadOnly

from .models import Banner, Page
from .serializers import BannerSerializer, PageSerializer


class BannerViewSet(CachedReadMixin, viewsets.ModelViewSet):
    serializer_class = BannerSerializer
    permission_classes = [IsAdminOrReadOnly]
    filterset_fields = ["placement", "is_active"]
    cache_prefix = "content:banner"
    cache_timeout = 60 * 10

    def get_queryset(self):
        qs = Banner.objects.all()
        if not (self.request.user.is_authenticated and self.request.user.is_staff):
            now = timezone.now()
            qs = qs.filter(is_active=True, starts_at__lte=now).filter(
                Q(ends_at__isnull=True) | Q(ends_at__gt=now)
            )
        return qs


class PageViewSet(CachedReadMixin, viewsets.ModelViewSet):
    serializer_class = PageSerializer
    permission_classes = [IsAdminOrReadOnly]
    lookup_field = "slug"
    cache_prefix = "content:page"
    cache_timeout = 60 * 30  # CMS pages are essentially static

    def get_queryset(self):
        qs = Page.objects.all()
        if not (self.request.user.is_authenticated and self.request.user.is_staff):
            qs = qs.filter(is_published=True)
        return qs
