"""Catalog signals — image post-processing + cache invalidation."""
from __future__ import annotations

from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver

from apps.common.cache import bump_cache_version

from .image_processing import convert_image_field_to_webp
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


# ---- Image conversion -----------------------------------------------------
def _convert_and_resave(instance, field_name: str) -> None:
    """Convert `instance.<field_name>` to WebP and persist the new path."""
    field = getattr(instance, field_name, None)
    if convert_image_field_to_webp(field):
        # Save only the changed field to avoid recursion.
        type(instance).objects.filter(pk=instance.pk).update(**{field_name: field.name})


@receiver(post_save, sender=ProductImage)
def product_image_to_webp(sender, instance: ProductImage, created, **kwargs):
    if created:
        _convert_and_resave(instance, "image")


@receiver(post_save, sender=Brand)
def brand_logo_to_webp(sender, instance: Brand, created, **kwargs):
    if created and instance.logo:
        _convert_and_resave(instance, "logo")


@receiver(post_save, sender=Category)
def category_images_to_webp(sender, instance: Category, created, **kwargs):
    if created:
        if instance.icon:
            _convert_and_resave(instance, "icon")
        if instance.image:
            _convert_and_resave(instance, "image")


# ---- Cache invalidation ---------------------------------------------------
# Any mutation to public-facing catalog data bumps the cache version, which
# instantly invalidates every cached DRF response without touching Redis.
_CACHEABLE = (Product, ProductVariant, ProductImage, Category, Brand, Tag,
              Attribute, AttributeValue)


def _invalidate(sender, **kwargs):  # noqa: ANN001
    bump_cache_version()


for _model in _CACHEABLE:
    post_save.connect(_invalidate, sender=_model, weak=False,
                      dispatch_uid=f"cache-bump-save-{_model.__name__}")
    post_delete.connect(_invalidate, sender=_model, weak=False,
                        dispatch_uid=f"cache-bump-delete-{_model.__name__}")
