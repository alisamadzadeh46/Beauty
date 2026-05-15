from django.db import models
from django.utils import timezone

from apps.common.models import SluggedModel, TimeStampedModel


class Banner(TimeStampedModel):
    class Placement(models.TextChoices):
        HERO = "hero", "Hero slider"
        STRIP = "strip", "Promo strip"
        SIDEBAR = "sidebar", "Sidebar"
        CATEGORY = "category", "Category page"

    title = models.CharField(max_length=140)
    subtitle = models.CharField(max_length=200, blank=True)
    image = models.ImageField(upload_to="banners/")
    mobile_image = models.ImageField(upload_to="banners/mobile/", blank=True, null=True)
    placement = models.CharField(max_length=12, choices=Placement.choices,
                                 default=Placement.HERO, db_index=True)
    cta_label = models.CharField(max_length=40, blank=True)
    cta_url = models.CharField(max_length=255, blank=True)
    sort_order = models.PositiveIntegerField(default=0)
    is_active = models.BooleanField(default=True, db_index=True)
    starts_at = models.DateTimeField(default=timezone.now)
    ends_at = models.DateTimeField(null=True, blank=True)

    class Meta:
        ordering = ("placement", "sort_order", "-created_at")

    def __str__(self) -> str:
        return f"[{self.placement}] {self.title}"


class Page(SluggedModel, TimeStampedModel):
    """A simple CMS page (About, Terms, Privacy, Contact, etc.)."""

    slug_source = "title"

    title = models.CharField(max_length=160)
    body = models.TextField()
    is_published = models.BooleanField(default=True, db_index=True)
    meta_description = models.CharField(max_length=300, blank=True)

    class Meta:
        ordering = ("title",)

    def __str__(self) -> str:
        return self.title
