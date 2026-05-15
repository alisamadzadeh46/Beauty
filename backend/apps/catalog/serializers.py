from rest_framework import serializers

from .models import (
    Attribute,
    AttributeValue,
    Brand,
    Category,
    Product,
    ProductImage,
    ProductVariant,
    Tag,
)


class TagSerializer(serializers.ModelSerializer):
    class Meta:
        model = Tag
        fields = ("id", "name", "slug")


class BrandSerializer(serializers.ModelSerializer):
    class Meta:
        model = Brand
        fields = ("id", "name", "slug", "description", "logo", "country", "is_featured")
        read_only_fields = ("id", "slug")


class CategoryBriefSerializer(serializers.ModelSerializer):
    class Meta:
        model = Category
        fields = ("id", "name", "slug")


class CategorySerializer(serializers.ModelSerializer):
    children = serializers.SerializerMethodField()

    class Meta:
        model = Category
        fields = ("id", "name", "slug", "parent", "description", "icon", "image",
                  "is_active", "sort_order", "children")
        read_only_fields = ("id", "slug")

    def get_children(self, obj: Category) -> list[dict]:
        return CategorySerializer(obj.get_children().filter(is_active=True), many=True).data


class AttributeValueSerializer(serializers.ModelSerializer):
    attribute_code = serializers.CharField(source="attribute.code", read_only=True)
    attribute_name = serializers.CharField(source="attribute.name", read_only=True)
    attribute_kind = serializers.CharField(source="attribute.kind", read_only=True)

    class Meta:
        model = AttributeValue
        fields = ("id", "attribute", "attribute_code", "attribute_name", "attribute_kind",
                  "value", "extra")


class AttributeSerializer(serializers.ModelSerializer):
    values = AttributeValueSerializer(many=True, read_only=True)

    class Meta:
        model = Attribute
        fields = ("id", "name", "code", "kind", "is_filterable", "values")


class ProductImageSerializer(serializers.ModelSerializer):
    class Meta:
        model = ProductImage
        fields = ("id", "image", "alt", "sort_order", "is_primary")


class ProductVariantSerializer(serializers.ModelSerializer):
    attribute_values = AttributeValueSerializer(many=True, read_only=True)
    attribute_value_ids = serializers.PrimaryKeyRelatedField(
        many=True, write_only=True, required=False,
        queryset=AttributeValue.objects.all(), source="attribute_values",
    )
    in_stock = serializers.BooleanField(read_only=True)
    discount_percent = serializers.IntegerField(read_only=True)

    class Meta:
        model = ProductVariant
        fields = ("id", "sku", "name", "price", "compare_at_price", "stock", "weight_grams",
                  "image", "is_default", "is_active", "in_stock", "discount_percent",
                  "attribute_values", "attribute_value_ids")


class ProductListSerializer(serializers.ModelSerializer):
    """Compact representation for grids/lists."""

    brand = serializers.CharField(source="brand.name", read_only=True)
    brand_slug = serializers.CharField(source="brand.slug", read_only=True)
    category = CategoryBriefSerializer(read_only=True)
    primary_image = serializers.SerializerMethodField()
    price = serializers.SerializerMethodField()
    compare_at_price = serializers.SerializerMethodField()
    discount_percent = serializers.SerializerMethodField()
    in_stock = serializers.SerializerMethodField()

    class Meta:
        model = Product
        fields = ("id", "name", "slug", "short_description", "brand", "brand_slug",
                  "category", "primary_image", "price", "compare_at_price",
                  "discount_percent", "rating_avg", "rating_count", "in_stock", "is_featured")

    def get_primary_image(self, obj: Product) -> str | None:
        img = next((i for i in obj.images.all() if i.is_primary), None) or obj.images.first()
        if img and img.image:
            return img.image.url
        return None

    def get_price(self, obj: Product):
        v = obj.default_variant
        return v.price if v else None

    def get_compare_at_price(self, obj: Product):
        v = obj.default_variant
        return v.compare_at_price if v else None

    def get_discount_percent(self, obj: Product) -> int:
        v = obj.default_variant
        return v.discount_percent if v else 0

    def get_in_stock(self, obj: Product) -> bool:
        return any(v.in_stock for v in obj.variants.all())


class ProductDetailSerializer(serializers.ModelSerializer):
    brand = BrandSerializer(read_only=True)
    category = CategoryBriefSerializer(read_only=True)
    tags = TagSerializer(many=True, read_only=True)
    images = ProductImageSerializer(many=True, read_only=True)
    variants = ProductVariantSerializer(many=True, read_only=True)

    class Meta:
        model = Product
        fields = ("id", "name", "slug", "short_description", "description",
                  "brand", "category", "tags", "status", "is_featured",
                  "rating_avg", "rating_count", "published_at",
                  "images", "variants", "created_at")


class ProductWriteSerializer(serializers.ModelSerializer):
    """For admin create/update operations on a product (variants/images managed separately)."""

    class Meta:
        model = Product
        fields = ("id", "name", "short_description", "description", "category", "brand",
                  "tags", "status", "is_featured", "published_at")
        read_only_fields = ("id",)
