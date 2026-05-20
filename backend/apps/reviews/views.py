from rest_framework import permissions, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle

from apps.common.permissions import IsOwnerOrReadOnly

from .models import Review
from .serializers import ReviewSerializer


class ReviewViewSet(viewsets.ModelViewSet):
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAuthenticatedOrReadOnly, IsOwnerOrReadOnly]
    filterset_fields = ["product", "rating", "status"]
    ordering_fields = ["created_at", "rating"]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "review"

    def get_queryset(self):
        qs = Review.objects.select_related("user", "product")
        if not (self.request.user.is_authenticated and self.request.user.is_staff):
            qs = qs.filter(status=Review.Status.APPROVED)
        return qs

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)


class ReviewAdminViewSet(viewsets.ModelViewSet):
    queryset = Review.objects.select_related("user", "product")
    serializer_class = ReviewSerializer
    permission_classes = [permissions.IsAdminUser]
    filterset_fields = ["product", "rating", "status", "user"]
    search_fields = ["title", "body", "user__email", "product__name"]
    ordering_fields = ["created_at", "rating"]

    @action(detail=True, methods=["post"])
    def approve(self, request, pk=None):
        review = self.get_object()
        review.status = Review.Status.APPROVED
        review.save(update_fields=["status"])
        return Response(ReviewSerializer(review).data)

    @action(detail=True, methods=["post"])
    def reject(self, request, pk=None):
        review = self.get_object()
        review.status = Review.Status.REJECTED
        review.save(update_fields=["status"])
        return Response(ReviewSerializer(review).data)
