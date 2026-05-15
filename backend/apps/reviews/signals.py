from decimal import Decimal

from django.db.models import Avg, Count
from django.db.models.signals import post_delete, post_save
from django.dispatch import receiver

from apps.catalog.models import Product

from .models import Review


def _refresh_product_rating(product: Product) -> None:
    stats = Review.objects.filter(product=product, status=Review.Status.APPROVED).aggregate(
        avg=Avg("rating"), count=Count("id"),
    )
    product.rating_avg = Decimal(stats["avg"] or 0).quantize(Decimal("0.01"))
    product.rating_count = stats["count"] or 0
    product.save(update_fields=["rating_avg", "rating_count"])


@receiver(post_save, sender=Review)
def _on_review_save(sender, instance: Review, **kwargs) -> None:
    _refresh_product_rating(instance.product)


@receiver(post_delete, sender=Review)
def _on_review_delete(sender, instance: Review, **kwargs) -> None:
    _refresh_product_rating(instance.product)
