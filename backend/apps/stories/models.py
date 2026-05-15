from django.db import models
from django.utils import timezone

from apps.catalog.models import Product
from apps.common.models import SluggedModel, TimeStampedModel


class Story(SluggedModel, TimeStampedModel):
    """A 'highlight' bubble at the top of the homepage, containing multiple slides."""

    title = models.CharField(max_length=80)
    cover = models.ImageField(upload_to="stories/covers/")
    is_active = models.BooleanField(default=True, db_index=True)
    sort_order = models.PositiveIntegerField(default=0)
    starts_at = models.DateTimeField(default=timezone.now)
    ends_at = models.DateTimeField(null=True, blank=True)

    slug_source = "title"

    class Meta:
        ordering = ("sort_order", "-created_at")
        verbose_name_plural = "Stories"

    def __str__(self) -> str:
        return self.title

    @property
    def is_live(self) -> bool:
        now = timezone.now()
        if not self.is_active or self.starts_at > now:
            return False
        return self.ends_at is None or self.ends_at > now


class StorySlide(TimeStampedModel):
    class MediaKind(models.TextChoices):
        IMAGE = "image", "Image"
        VIDEO = "video", "Video"

    story = models.ForeignKey(Story, on_delete=models.CASCADE, related_name="slides")
    media_kind = models.CharField(max_length=10, choices=MediaKind.choices,
                                  default=MediaKind.IMAGE)
    image = models.ImageField(upload_to="stories/slides/", blank=True, null=True)
    video = models.FileField(upload_to="stories/videos/", blank=True, null=True)
    caption = models.CharField(max_length=200, blank=True)
    cta_label = models.CharField(max_length=40, blank=True)
    cta_url = models.URLField(blank=True)
    linked_product = models.ForeignKey(Product, null=True, blank=True,
                                       on_delete=models.SET_NULL, related_name="story_slides")
    duration_seconds = models.PositiveIntegerField(default=5)
    sort_order = models.PositiveIntegerField(default=0)

    class Meta:
        ordering = ("sort_order", "id")

    def __str__(self) -> str:
        return f"{self.story.title} — slide {self.sort_order}"


class StoryView(TimeStampedModel):
    story = models.ForeignKey(Story, on_delete=models.CASCADE, related_name="views")
    slide = models.ForeignKey(StorySlide, on_delete=models.CASCADE, related_name="views",
                              null=True, blank=True)
    user_id = models.BigIntegerField(null=True, blank=True, db_index=True)
    session_key = models.CharField(max_length=64, blank=True, db_index=True)

    class Meta:
        indexes = [models.Index(fields=["story", "created_at"])]
