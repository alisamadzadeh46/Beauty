from django.conf import settings
from django.core.validators import MaxValueValidator, MinValueValidator
from django.db import models

from apps.catalog.models import Product
from apps.common.models import TimeStampedModel


class Review(TimeStampedModel):
    class Status(models.TextChoices):
        PENDING = "pending", "Pending"
        APPROVED = "approved", "Approved"
        REJECTED = "rejected", "Rejected"

    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="reviews")
    user = models.ForeignKey(settings.AUTH_USER_MODEL, on_delete=models.CASCADE,
                             related_name="reviews")
    rating = models.PositiveSmallIntegerField(
        validators=[MinValueValidator(1), MaxValueValidator(5)],
    )
    title = models.CharField(max_length=140, blank=True)
    body = models.TextField()
    status = models.CharField(max_length=10, choices=Status.choices,
                              default=Status.PENDING, db_index=True)

    class Meta:
        ordering = ("-created_at",)
        unique_together = [("product", "user")]

    def __str__(self) -> str:
        return f"{self.user} -> {self.product} ({self.rating}/5)"
