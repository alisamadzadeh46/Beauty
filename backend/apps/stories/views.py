from django.db.models import Q
from django.utils import timezone
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.common.cache import CachedReadMixin
from apps.common.permissions import IsAdminOrReadOnly

from .models import Story, StorySlide, StoryView
from .serializers import (
    StoryDetailSerializer,
    StoryListSerializer,
    StorySlideSerializer,
    StoryWriteSerializer,
)


class StoryViewSet(CachedReadMixin, viewsets.ModelViewSet):
    queryset = Story.objects.all()
    serializer_class = StoryDetailSerializer
    lookup_field = "slug"
    permission_classes = [IsAdminOrReadOnly]
    cache_prefix = "stories:story"
    cache_timeout = 60 * 5

    def get_queryset(self):
        qs = Story.objects.prefetch_related("slides__linked_product")
        if not (self.request.user.is_authenticated and self.request.user.is_staff):
            now = timezone.now()
            qs = qs.filter(is_active=True, starts_at__lte=now).filter(
                Q(ends_at__isnull=True) | Q(ends_at__gt=now)
            )
        return qs

    def get_serializer_class(self):
        if self.action == "list":
            return StoryListSerializer
        if self.action in {"create", "update", "partial_update"}:
            return StoryWriteSerializer
        return StoryDetailSerializer

    @action(detail=True, methods=["post"], permission_classes=[permissions.AllowAny])
    def view(self, request, slug=None):
        """Record that a viewer watched this story (or a specific slide)."""
        story = self.get_object()
        slide_id = request.data.get("slide_id")
        slide = StorySlide.objects.filter(pk=slide_id, story=story).first() if slide_id else None
        StoryView.objects.create(
            story=story,
            slide=slide,
            user_id=request.user.id if request.user.is_authenticated else None,
            session_key=request.session.session_key or "",
        )
        return Response(status=status.HTTP_204_NO_CONTENT)


class StorySlideViewSet(viewsets.ModelViewSet):
    serializer_class = StorySlideSerializer
    permission_classes = [permissions.IsAdminUser]

    def get_queryset(self):
        return StorySlide.objects.filter(story_id=self.kwargs["story_pk"])

    def perform_create(self, serializer):
        serializer.save(story_id=self.kwargs["story_pk"])
