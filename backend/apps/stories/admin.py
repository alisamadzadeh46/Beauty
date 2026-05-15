from django.contrib import admin

from .models import Story, StorySlide


class StorySlideInline(admin.TabularInline):
    model = StorySlide
    extra = 1


@admin.register(Story)
class StoryAdmin(admin.ModelAdmin):
    list_display = ("title", "is_active", "sort_order", "starts_at", "ends_at")
    list_filter = ("is_active",)
    search_fields = ("title",)
    prepopulated_fields = {"slug": ("title",)}
    inlines = [StorySlideInline]
