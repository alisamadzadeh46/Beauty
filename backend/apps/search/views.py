from elasticsearch_dsl import Q
from rest_framework import permissions
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.catalog.models import Product
from apps.catalog.serializers import ProductListSerializer

from .documents import ProductDocument


class ProductSearchView(APIView):
    """Full-text product search powered by Elasticsearch.

    Query params:
        q          search terms
        brand      brand slug
        category   category slug
        min_price / max_price
        page / page_size
    """
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        q = (request.query_params.get("q") or "").strip()
        page = max(int(request.query_params.get("page", 1) or 1), 1)
        page_size = min(int(request.query_params.get("page_size", 20) or 20), 100)
        offset = (page - 1) * page_size

        search = ProductDocument.search()

        if q:
            search = search.query(
                "multi_match",
                query=q,
                fields=["name^3", "short_description^2", "description", "brand.name^2"],
                fuzziness="AUTO",
            )

        if brand := request.query_params.get("brand"):
            search = search.filter("term", **{"brand.slug": brand})
        if category := request.query_params.get("category"):
            search = search.filter("term", **{"category.slug": category})

        price_range = {}
        if (mn := request.query_params.get("min_price")):
            price_range["gte"] = float(mn)
        if (mx := request.query_params.get("max_price")):
            price_range["lte"] = float(mx)
        if price_range:
            search = search.filter("range", min_price=price_range)

        if request.query_params.get("in_stock") in {"1", "true", "True"}:
            search = search.filter("term", in_stock=True)

        # facets
        search.aggs.bucket("brands", "terms", field="brand.slug", size=20)
        search.aggs.bucket("categories", "terms", field="category.slug", size=20)
        search.aggs.metric("price_stats", "stats", field="min_price")

        # ordering
        if (ordering := request.query_params.get("ordering")):
            search = search.sort(ordering)

        total = search.count()
        results = search[offset:offset + page_size].execute()

        # hydrate from DB for fully serialized output
        ids = [hit.id for hit in results]
        qs = (Product.objects.filter(id__in=ids)
              .select_related("brand", "category")
              .prefetch_related("images", "variants"))
        order = {pid: i for i, pid in enumerate(ids)}
        products = sorted(qs, key=lambda p: order.get(p.id, 0))

        aggs = results.aggregations.to_dict()
        return Response({
            "count": total,
            "page": page,
            "page_size": page_size,
            "total_pages": (total + page_size - 1) // page_size,
            "results": ProductListSerializer(products, many=True).data,
            "facets": {
                "brands": aggs.get("brands", {}).get("buckets", []),
                "categories": aggs.get("categories", {}).get("buckets", []),
                "price": aggs.get("price_stats", {}),
            },
        })


class SuggestView(APIView):
    """Lightweight autocomplete using prefix match on product name."""
    permission_classes = [permissions.AllowAny]

    def get(self, request):
        q = (request.query_params.get("q") or "").strip()
        if not q:
            return Response({"suggestions": []})
        search = ProductDocument.search().query(
            Q("match_phrase_prefix", name={"query": q, "max_expansions": 20}),
        )[:8]
        results = search.execute()
        return Response({
            "suggestions": [{"name": h.name, "slug": h.slug} for h in results],
        })
