from django_elasticsearch_dsl import Document, fields
from django_elasticsearch_dsl.registries import registry

from apps.catalog.models import Brand, Category, Product


@registry.register_document
class ProductDocument(Document):
    brand = fields.ObjectField(properties={
        "id": fields.IntegerField(),
        "name": fields.TextField(),
        "slug": fields.KeywordField(),
    })
    category = fields.ObjectField(properties={
        "id": fields.IntegerField(),
        "name": fields.TextField(),
        "slug": fields.KeywordField(),
    })
    tags = fields.KeywordField(multi=True)
    min_price = fields.FloatField()
    in_stock = fields.BooleanField()

    class Index:
        name = "products"
        settings = {"number_of_shards": 1, "number_of_replicas": 0}

    class Django:
        model = Product
        fields = ("id", "name", "slug", "short_description", "description",
                  "status", "is_featured", "rating_avg", "rating_count", "created_at")
        related_models = [Brand, Category]

    def get_queryset(self):
        return (super().get_queryset()
                .filter(status=Product.Status.ACTIVE)
                .select_related("brand", "category")
                .prefetch_related("tags", "variants"))

    def get_indexing_queryset(self):
        """Override to pass `chunk_size` to `.iterator()`.

        Django 5+ requires `chunk_size` when calling `iterator()` on a queryset
        that uses `prefetch_related`; without it, `iterator()` raises
        ``ValueError``. django-elasticsearch-dsl's default does not pass one.
        """
        return self.get_queryset().iterator(chunk_size=500)

    def get_instances_from_related(self, related_instance):
        if isinstance(related_instance, Brand):
            return Product.objects.filter(brand=related_instance)
        if isinstance(related_instance, Category):
            return Product.objects.filter(category=related_instance)
        return None

    def prepare_tags(self, instance):
        return [t.slug for t in instance.tags.all()]

    def prepare_min_price(self, instance):
        prices = [v.price for v in instance.variants.all() if v.is_active]
        return float(min(prices)) if prices else None

    def prepare_in_stock(self, instance):
        return any(v.stock > 0 and v.is_active for v in instance.variants.all())
