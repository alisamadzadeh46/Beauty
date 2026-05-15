from rest_framework import serializers

from apps.catalog.models import ProductVariant

from .models import Cart, CartItem


class CartItemVariantSerializer(serializers.ModelSerializer):
    product_name = serializers.CharField(source="product.name", read_only=True)
    product_slug = serializers.CharField(source="product.slug", read_only=True)
    image = serializers.SerializerMethodField()

    class Meta:
        model = ProductVariant
        fields = ("id", "sku", "name", "price", "compare_at_price", "stock",
                  "product_name", "product_slug", "image")

    def get_image(self, obj: ProductVariant) -> str | None:
        img = obj.image
        if not img:
            img = next((i for i in obj.product.images.all() if i.is_primary), None) \
                  or obj.product.images.first()
        return img.image.url if img and img.image else None


class CartItemSerializer(serializers.ModelSerializer):
    variant = CartItemVariantSerializer(read_only=True)
    variant_id = serializers.PrimaryKeyRelatedField(
        write_only=True, queryset=ProductVariant.objects.filter(is_active=True), source="variant",
    )
    line_total = serializers.DecimalField(max_digits=14, decimal_places=2, read_only=True)

    class Meta:
        model = CartItem
        fields = ("id", "variant", "variant_id", "quantity", "line_total", "created_at")
        read_only_fields = ("id", "created_at", "line_total")

    def validate(self, attrs):
        variant: ProductVariant = attrs.get("variant") or self.instance.variant
        quantity = attrs.get("quantity", getattr(self.instance, "quantity", 1))
        if quantity > variant.stock:
            raise serializers.ValidationError({"quantity": "Not enough stock."})
        return attrs


class CartSerializer(serializers.ModelSerializer):
    items = CartItemSerializer(many=True, read_only=True)
    subtotal = serializers.DecimalField(max_digits=14, decimal_places=2, read_only=True)
    total_items = serializers.IntegerField(read_only=True)

    class Meta:
        model = Cart
        fields = ("uuid", "items", "subtotal", "total_items", "updated_at")
