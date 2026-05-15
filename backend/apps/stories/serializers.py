from rest_framework import serializers

from .models import Story, StorySlide


class StorySlideSerializer(serializers.ModelSerializer):
    product_slug = serializers.CharField(source="linked_product.slug", read_only=True)
    product_name = serializers.CharField(source="linked_product.name", read_only=True)

    class Meta:
        model = StorySlide
        fields = ("id", "media_kind", "image", "video", "caption",
                  "cta_label", "cta_url", "linked_product", "product_slug", "product_name",
                  "duration_seconds", "sort_order")


class StoryListSerializer(serializers.ModelSerializer):
    slides_count = serializers.IntegerField(source="slides.count", read_only=True)

    class Meta:
        model = Story
        fields = ("id", "title", "slug", "cover", "slides_count", "sort_order")


class StoryDetailSerializer(serializers.ModelSerializer):
    slides = StorySlideSerializer(many=True, read_only=True)

    class Meta:
        model = Story
        fields = ("id", "title", "slug", "cover", "is_active", "sort_order",
                  "starts_at", "ends_at", "slides")


class StoryWriteSerializer(serializers.ModelSerializer):
    class Meta:
        model = Story
        fields = ("id", "title", "slug", "cover", "is_active", "sort_order",
                  "starts_at", "ends_at")
        read_only_fields = ("id", "slug")
