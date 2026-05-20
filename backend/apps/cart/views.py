from django.shortcuts import get_object_or_404
from rest_framework import permissions, status, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.throttling import ScopedRateThrottle
from rest_framework.views import APIView

from .models import CartItem
from .serializers import CartItemSerializer, CartSerializer
from .services import get_or_create_cart


class CartView(APIView):
    """GET — current cart (creates one if needed). DELETE — clear it."""
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        cart = get_or_create_cart(request)
        return Response(CartSerializer(cart).data)

    def delete(self, request):
        cart = get_or_create_cart(request)
        cart.items.all().delete()
        return Response(CartSerializer(cart).data)


class CartItemViewSet(viewsets.ModelViewSet):
    serializer_class = CartItemSerializer
    permission_classes = [permissions.AllowAny]
    http_method_names = ["get", "post", "patch", "delete"]
    throttle_classes = [ScopedRateThrottle]
    throttle_scope = "cart"

    def get_queryset(self):
        cart = get_or_create_cart(self.request)
        return cart.items.select_related("variant__product")

    def create(self, request, *args, **kwargs):
        cart = get_or_create_cart(request)
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        variant = serializer.validated_data["variant"]
        quantity = serializer.validated_data.get("quantity", 1)

        item, created = CartItem.objects.get_or_create(
            cart=cart, variant=variant, defaults={"quantity": quantity},
        )
        if not created:
            item.quantity = min(item.quantity + quantity, variant.stock)
            item.save(update_fields=["quantity"])

        return Response(CartItemSerializer(item).data,
                        status=status.HTTP_201_CREATED if created else status.HTTP_200_OK)

    @action(detail=True, methods=["post"])
    def increment(self, request, pk=None):
        item = self.get_object()
        if item.quantity + 1 > item.variant.stock:
            return Response({"detail": "Not enough stock."}, status=400)
        item.quantity += 1
        item.save(update_fields=["quantity"])
        return Response(CartItemSerializer(item).data)

    @action(detail=True, methods=["post"])
    def decrement(self, request, pk=None):
        item = self.get_object()
        if item.quantity <= 1:
            item.delete()
            return Response(status=status.HTTP_204_NO_CONTENT)
        item.quantity -= 1
        item.save(update_fields=["quantity"])
        return Response(CartItemSerializer(item).data)
