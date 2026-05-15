from rest_framework import serializers

from .models import Review


class ReviewSerializer(serializers.ModelSerializer):
    user_name = serializers.CharField(source="user.full_name", read_only=True)
    user_email = serializers.EmailField(source="user.email", read_only=True)
    product_slug = serializers.SlugRelatedField(
        slug_field="slug", source="product", read_only=True,
    )

    class Meta:
        model = Review
        fields = ("id", "product", "product_slug", "user_name", "user_email",
                  "rating", "title", "body", "status", "created_at")
        read_only_fields = ("id", "status", "created_at", "user_name", "user_email")
