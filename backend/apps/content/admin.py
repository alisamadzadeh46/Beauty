from django.contrib import admin

from .models import Banner, Page


@admin.register(Banner)
class BannerAdmin(admin.ModelAdmin):
    list_display = ("title", "placement", "is_active", "sort_order", "starts_at", "ends_at")
    list_filter = ("placement", "is_active")
    search_fields = ("title", "subtitle")


@admin.register(Page)
class PageAdmin(admin.ModelAdmin):
    list_display = ("title", "slug", "is_published", "updated_at")
    list_filter = ("is_published",)
    search_fields = ("title", "body")
    prepopulated_fields = {"slug": ("title",)}
