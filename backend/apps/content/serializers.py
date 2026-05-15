from rest_framework import serializers

from .models import Banner, Page


class BannerSerializer(serializers.ModelSerializer):
    class Meta:
        model = Banner
        fields = ("id", "title", "subtitle", "image", "mobile_image", "placement",
                  "cta_label", "cta_url", "sort_order", "is_active",
                  "starts_at", "ends_at")
        read_only_fields = ("id",)


class PageSerializer(serializers.ModelSerializer):
    class Meta:
        model = Page
        fields = ("id", "title", "slug", "body", "is_published", "meta_description",
                  "created_at", "updated_at")
        read_only_fields = ("id", "slug", "created_at", "updated_at")
