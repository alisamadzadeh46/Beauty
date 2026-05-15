from django.db.models import F
from django_filters import rest_framework as filters

from .models import Category, Product


class ProductFilter(filters.FilterSet):
    category = filters.CharFilter(method="filter_category")
    brand = filters.CharFilter(field_name="brand__slug")
    brands = filters.BaseInFilter(field_name="brand__slug")
    tags = filters.BaseInFilter(field_name="tags__slug")
    min_price = filters.NumberFilter(field_name="variants__price", lookup_expr="gte", distinct=True)
    max_price = filters.NumberFilter(field_name="variants__price", lookup_expr="lte", distinct=True)
    in_stock = filters.BooleanFilter(method="filter_in_stock")
    on_sale = filters.BooleanFilter(method="filter_on_sale")
    featured = filters.BooleanFilter(field_name="is_featured")
    attr = filters.CharFilter(method="filter_attribute")

    class Meta:
        model = Product
        fields = ["category", "brand", "brands", "tags", "featured"]

    def filter_category(self, queryset, name, value):
        try:
            cat = Category.objects.get(slug=value)
        except Category.DoesNotExist:
            return queryset.none()
        return queryset.filter(category__in=cat.get_descendants(include_self=True))

    def filter_in_stock(self, queryset, name, value):
        if value:
            return queryset.filter(variants__stock__gt=0, variants__is_active=True).distinct()
        return queryset

    def filter_on_sale(self, queryset, name, value):
        if value:
            return queryset.filter(
                variants__compare_at_price__isnull=False,
                variants__compare_at_price__gt=F("variants__price"),
            ).distinct()
        return queryset

    def filter_attribute(self, queryset, name, value):
        """Filter by ``attr=code:val1,val2``; repeatable in query string."""
        result = queryset
        for raw in self.request.GET.getlist("attr"):
            if ":" not in raw:
                continue
            code, vals = raw.split(":", 1)
            value_list = [v for v in vals.split(",") if v]
            if not value_list:
                continue
            result = result.filter(
                variants__attribute_values__attribute__code=code,
                variants__attribute_values__value__in=value_list,
            )
        return result.distinct()
