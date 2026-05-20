from django.apps import AppConfig


class CatalogConfig(AppConfig):
    name = "apps.catalog"
    verbose_name = "Catalog"

    def ready(self) -> None:
        # Register WebP conversion signals for product/brand/category images.
        from . import signals  # noqa: F401
