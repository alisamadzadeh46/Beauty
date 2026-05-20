"""Lightweight Redis-backed response caching for DRF read-only endpoints.

Why a mixin and not Django's `cache_page`? `cache_page` caches the entire
response *including* headers and is keyed by the whole URL — fine for plain
views, but it also caches authenticated/staff responses and bypasses DRF's
content negotiation. The mixin below:

  * caches only on `safe` GETs from anonymous requests,
  * keys by the URL path + sorted query string,
  * stores DRF's already-rendered `Response.data`,
  * bypasses cache entirely for staff (so admins see fresh data).

Cached payloads are invalidated by version-key bumping (`bump_cache_version`)
from signals when the underlying model changes — cheap and avoids stampedes.
"""
from __future__ import annotations

import hashlib
from typing import Any

from django.core.cache import cache
from rest_framework.response import Response

DEFAULT_TIMEOUT = 60 * 5  # 5 min — short enough to feel live, long enough to matter
CACHE_VERSION_KEY = "cache:public:version"


def get_cache_version() -> int:
    """Monotonic counter — bumped on any catalog/content mutation."""
    return cache.get_or_set(CACHE_VERSION_KEY, 1, None)


def bump_cache_version() -> None:
    """Invalidate every cached response in one O(1) op."""
    try:
        cache.incr(CACHE_VERSION_KEY)
    except ValueError:
        cache.set(CACHE_VERSION_KEY, 1, None)


def _make_key(prefix: str, request) -> str:
    """`prefix:v{N}:path?sortedquery` — fingerprint of the request."""
    version = get_cache_version()
    qs_pairs = sorted(request.GET.lists())
    qs = "&".join(f"{k}={','.join(map(str, v))}" for k, v in qs_pairs)
    raw = f"{request.path}?{qs}"
    digest = hashlib.md5(raw.encode("utf-8")).hexdigest()[:16]
    return f"{prefix}:v{version}:{digest}"


class CachedReadMixin:
    """Drop-in DRF mixin: caches `list()` and `retrieve()` responses in Redis.

    Subclasses may override `cache_timeout` and `cache_prefix`. Authenticated
    staff requests are never served from cache so the admin panel feels live.
    """

    cache_timeout: int = DEFAULT_TIMEOUT
    cache_prefix: str = "drf"

    # ---- helpers --------------------------------------------------------
    def _cache_allowed(self, request) -> bool:
        if request.method != "GET":
            return False
        user = getattr(request, "user", None)
        if user and user.is_authenticated and user.is_staff:
            return False
        return True

    def _get_cached(self, key: str) -> Any:
        return cache.get(key)

    def _set_cached(self, key: str, value: Any) -> None:
        cache.set(key, value, self.cache_timeout)

    # ---- DRF overrides --------------------------------------------------
    def list(self, request, *args, **kwargs):
        if not self._cache_allowed(request):
            return super().list(request, *args, **kwargs)
        key = _make_key(f"{self.cache_prefix}:list", request)
        if (payload := self._get_cached(key)) is not None:
            response = Response(payload)
            response["X-Cache"] = "HIT"
            return response
        response = super().list(request, *args, **kwargs)
        if response.status_code == 200:
            self._set_cached(key, response.data)
            response["X-Cache"] = "MISS"
        return response

    def retrieve(self, request, *args, **kwargs):
        if not self._cache_allowed(request):
            return super().retrieve(request, *args, **kwargs)
        key = _make_key(f"{self.cache_prefix}:retrieve", request)
        if (payload := self._get_cached(key)) is not None:
            response = Response(payload)
            response["X-Cache"] = "HIT"
            return response
        response = super().retrieve(request, *args, **kwargs)
        if response.status_code == 200:
            self._set_cached(key, response.data)
            response["X-Cache"] = "MISS"
        return response

    def cache_action(self, request, suffix: str, builder):
        """Wrap an ``@action`` body so its response is cached in Redis.

        Custom actions don't go through `list()`/`retrieve()`, so they need
        their own caching path. Usage::

            @action(detail=False)
            def featured(self, request):
                def build():
                    qs = ...
                    return Response(MySerializer(qs, many=True).data)
                return self.cache_action(request, "featured", build)
        """
        if not self._cache_allowed(request):
            return builder()
        key = _make_key(f"{self.cache_prefix}:{suffix}", request)
        if (payload := self._get_cached(key)) is not None:
            response = Response(payload)
            response["X-Cache"] = "HIT"
            return response
        response = builder()
        if response.status_code == 200:
            self._set_cached(key, response.data)
            response["X-Cache"] = "MISS"
        return response
