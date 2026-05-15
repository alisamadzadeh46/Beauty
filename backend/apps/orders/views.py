from rest_framework import mixins, permissions, viewsets
from rest_framework.decorators import action
from rest_framework.response import Response

from apps.cart.services import get_or_create_cart
from apps.users.models import Address

from .models import Order
from .serializers import (
    CheckoutSerializer,
    OrderSerializer,
    OrderStatusUpdateSerializer,
)
from .services import place_order_from_cart, transition_order_status


class OrderViewSet(mixins.ListModelMixin, mixins.RetrieveModelMixin, viewsets.GenericViewSet):
    """User-facing order endpoints."""
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAuthenticated]
    lookup_field = "uuid"

    def get_queryset(self):
        return (Order.objects.filter(user=self.request.user)
                .prefetch_related("items", "history"))

    @action(detail=False, methods=["post"])
    def checkout(self, request):
        serializer = CheckoutSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        address = Address.objects.get(pk=serializer.validated_data["address_id"],
                                      user=request.user)
        cart = get_or_create_cart(request)
        order = place_order_from_cart(
            user=request.user,
            cart=cart,
            address=address,
            note=serializer.validated_data.get("note", ""),
        )
        return Response(OrderSerializer(order).data, status=201)

    @action(detail=True, methods=["post"])
    def cancel(self, request, uuid=None):
        order = self.get_object()
        transition_order_status(order=order, new_status=Order.Status.CANCELLED,
                                actor=request.user, note="Cancelled by customer")
        return Response(OrderSerializer(order).data)


class OrderAdminViewSet(viewsets.ModelViewSet):
    """Staff order management."""
    queryset = Order.objects.all().prefetch_related("items", "history")
    serializer_class = OrderSerializer
    permission_classes = [permissions.IsAdminUser]
    lookup_field = "uuid"
    filterset_fields = ["status", "user"]
    search_fields = ["number", "user__email", "recipient", "phone"]
    ordering_fields = ["created_at", "total", "status"]
    http_method_names = ["get", "post", "delete"]

    @action(detail=True, methods=["post"], url_path="set-status")
    def set_status(self, request, uuid=None):
        order = self.get_object()
        serializer = OrderStatusUpdateSerializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        transition_order_status(
            order=order,
            new_status=serializer.validated_data["status"],
            actor=request.user,
            note=serializer.validated_data.get("note", ""),
        )
        return Response(OrderSerializer(order).data)
