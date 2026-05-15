from rest_framework import serializers

from apps.users.models import Address

from .models import Order, OrderItem, OrderStatusHistory


class OrderItemSerializer(serializers.ModelSerializer):
    line_total = serializers.DecimalField(max_digits=14, decimal_places=2, read_only=True)
    product_slug = serializers.CharField(source="variant.product.slug", read_only=True)

    class Meta:
        model = OrderItem
        fields = ("id", "variant", "product_name", "product_slug", "variant_name", "sku",
                  "unit_price", "quantity", "line_total")


class OrderStatusHistorySerializer(serializers.ModelSerializer):
    class Meta:
        model = OrderStatusHistory
        fields = ("id", "status", "note", "created_at")


class OrderSerializer(serializers.ModelSerializer):
    items = OrderItemSerializer(many=True, read_only=True)
    history = OrderStatusHistorySerializer(many=True, read_only=True)

    class Meta:
        model = Order
        fields = ("uuid", "number", "status", "payment_method",
                  "recipient", "phone", "province", "city", "postal_code",
                  "address_line1", "address_line2",
                  "subtotal", "shipping_cost", "total", "note",
                  "items", "history", "created_at")
        read_only_fields = fields


class CheckoutSerializer(serializers.Serializer):
    address_id = serializers.IntegerField()
    note = serializers.CharField(required=False, allow_blank=True, max_length=500)

    def validate_address_id(self, value):
        user = self.context["request"].user
        if not Address.objects.filter(pk=value, user=user).exists():
            raise serializers.ValidationError("Address not found.")
        return value


class OrderStatusUpdateSerializer(serializers.Serializer):
    status = serializers.ChoiceField(choices=Order.Status.choices)
    note = serializers.CharField(required=False, allow_blank=True, max_length=255)
