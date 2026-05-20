from django.apps import AppConfig


class ContentConfig(AppConfig):
    name = "apps.content"
    verbose_name = "Content"

    def ready(self) -> None:
        from django.db.models.signals import post_delete, post_save

        from apps.common.cache import bump_cache_version

        from .models import Banner, Page

        def _bump(sender, **kwargs):  # noqa: ANN001
            bump_cache_version()

        for model in (Banner, Page):
            post_save.connect(_bump, sender=model, weak=False,
                              dispatch_uid=f"cache-bump-save-{model.__name__}")
            post_delete.connect(_bump, sender=model, weak=False,
                                dispatch_uid=f"cache-bump-delete-{model.__name__}")
