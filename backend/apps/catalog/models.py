from decimal import Decimal

from django.core.validators import MinValueValidator
from django.db import models
from mptt.models import MPTTModel, TreeForeignKey

from apps.common.models import SluggedModel, TimeStampedModel


class Category(MPTTModel, SluggedModel, TimeStampedModel):
    name = models.CharField(max_length=120)
    parent = TreeForeignKey(
        "self", null=True, blank=True, on_delete=models.CASCADE, related_name="children"
    )
    description = models.TextField(blank=True)
    icon = models.ImageField(upload_to="categories/icons/", blank=True, null=True)
    image = models.ImageField(upload_to="categories/", blank=True, null=True)
    is_active = models.BooleanField(default=True, db_index=True)
    sort_order = models.PositiveIntegerField(default=0)

    class MPTTMeta:
        order_insertion_by = ["sort_order", "name"]

    class Meta:
        verbose_name_plural = "Categories"

    def __str__(self) -> str:
        return self.name


class Brand(SluggedModel, TimeStampedModel):
    name = models.CharField(max_length=120, unique=True)
    description = models.TextField(blank=True)
    logo = models.ImageField(upload_to="brands/", blank=True, null=True)
    country = models.CharField(max_length=80, blank=True)
    is_featured = models.BooleanField(default=False, db_index=True)

    class Meta:
        ordering = ("name",)

    def __str__(self) -> str:
        return self.name


class Tag(SluggedModel, TimeStampedModel):
    name = models.CharField(max_length=60, unique=True)

    def __str__(self) -> str:
        return self.name


class Attribute(TimeStampedModel):
    """A product attribute definition (e.g. Color, Volume, Skin Type)."""

    class Kind(models.TextChoices):
        TEXT = "text", "Text"
        COLOR = "color", "Color"
        NUMBER = "number", "Number"

    name = models.CharField(max_length=80, unique=True)
    code = models.SlugField(max_length=80, unique=True)
    kind = models.CharField(max_length=10, choices=Kind.choices, default=Kind.TEXT)
    is_filterable = models.BooleanField(default=True)

    def __str__(self) -> str:
        return self.name


class AttributeValue(TimeStampedModel):
    attribute = models.ForeignKey(Attribute, on_delete=models.CASCADE, related_name="values")
    value = models.CharField(max_length=120)
    extra = models.CharField(max_length=120, blank=True, help_text="e.g. hex code for colors")

    class Meta:
        unique_together = [("attribute", "value")]
        ordering = ("attribute__name", "value")

    def __str__(self) -> str:
        return f"{self.attribute.name}: {self.value}"


class Product(SluggedModel, TimeStampedModel):
    class Status(models.TextChoices):
        DRAFT = "draft", "Draft"
        ACTIVE = "active", "Active"
        ARCHIVED = "archived", "Archived"

    name = models.CharField(max_length=200)
    short_description = models.CharField(max_length=320, blank=True)
    description = models.TextField(blank=True)
    category = models.ForeignKey(Category, on_delete=models.PROTECT, related_name="products")
    brand = models.ForeignKey(Brand, on_delete=models.PROTECT, related_name="products")
    tags = models.ManyToManyField(Tag, blank=True, related_name="products")

    status = models.CharField(max_length=10, choices=Status.choices, default=Status.DRAFT,
                              db_index=True)
    is_featured = models.BooleanField(default=False, db_index=True)

    rating_avg = models.DecimalField(max_digits=3, decimal_places=2, default=Decimal("0"))
    rating_count = models.PositiveIntegerField(default=0)

    published_at = models.DateTimeField(null=True, blank=True, db_index=True)

    class Meta:
        ordering = ("-created_at",)
        indexes = [
            models.Index(fields=["status", "is_featured"]),
        ]

    def __str__(self) -> str:
        return self.name

    @property
    def default_variant(self) -> "ProductVariant | None":
        return self.variants.filter(is_default=True).first() or self.variants.first()


class ProductImage(TimeStampedModel):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="images")
    image = models.ImageField(upload_to="products/")
    alt = models.CharField(max_length=200, blank=True)
    sort_order = models.PositiveIntegerField(default=0)
    is_primary = models.BooleanField(default=False)

    class Meta:
        ordering = ("-is_primary", "sort_order", "id")

    def __str__(self) -> str:
        return f"Image of {self.product_id}"


class ProductVariant(TimeStampedModel):
    product = models.ForeignKey(Product, on_delete=models.CASCADE, related_name="variants")
    sku = models.CharField(max_length=64, unique=True)
    name = models.CharField(max_length=160, blank=True,
                            help_text="Variant label, e.g. '50ml' or 'Red'")
    price = models.DecimalField(max_digits=12, decimal_places=2,
                                validators=[MinValueValidator(Decimal("0"))])
    compare_at_price = models.DecimalField(
        max_digits=12, decimal_places=2, null=True, blank=True,
        validators=[MinValueValidator(Decimal("0"))],
        help_text="Original price; if set and > price, shown as discount.",
    )
    stock = models.PositiveIntegerField(default=0)
    weight_grams = models.PositiveIntegerField(default=0)
    attribute_values = models.ManyToManyField(AttributeValue, blank=True, related_name="variants")
    image = models.ForeignKey(ProductImage, on_delete=models.SET_NULL, null=True, blank=True,
                              related_name="variants_using")
    is_default = models.BooleanField(default=False)
    is_active = models.BooleanField(default=True)

    class Meta:
        ordering = ("product", "-is_default", "id")
        constraints = [
            models.UniqueConstraint(
                fields=["product"],
                condition=models.Q(is_default=True),
                name="unique_default_variant_per_product",
            ),
        ]

    def __str__(self) -> str:
        return f"{self.product.name} / {self.name or self.sku}"

    @property
    def in_stock(self) -> bool:
        return self.is_active and self.stock > 0

    @property
    def discount_percent(self) -> int:
        if self.compare_at_price and self.compare_at_price > self.price:
            return int(round((self.compare_at_price - self.price) / self.compare_at_price * 100))
        return 0
