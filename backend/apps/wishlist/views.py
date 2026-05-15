from rest_framework import mixins, permissions, status, viewsets
from rest_framework.response import Response

from .models import WishlistItem
from .serializers import WishlistItemSerializer


class WishlistViewSet(mixins.ListModelMixin, mixins.CreateModelMixin,
                      mixins.DestroyModelMixin, viewsets.GenericViewSet):
    serializer_class = WishlistItemSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        return (WishlistItem.objects
                .filter(user=self.request.user)
                .select_related("product__brand", "product__category")
                .prefetch_related("product__images", "product__variants"))

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        item, created = WishlistItem.objects.get_or_create(
            user=request.user, product=serializer.validated_data["product"],
        )
        return Response(WishlistItemSerializer(item).data,
                        status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)
