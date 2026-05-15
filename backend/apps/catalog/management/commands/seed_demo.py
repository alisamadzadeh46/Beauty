"""Populate the database with a rich demo dataset.

Creates categories, brands, products with variants AND placeholder images,
stories, and banners — enough to make every section of the storefront feel
populated for visual review.

Idempotent: safe to run multiple times.
"""
from __future__ import annotations

import random
import urllib.error
import urllib.parse
import urllib.request
from decimal import Decimal
from io import BytesIO
from pathlib import Path

from django.core.files.base import ContentFile
from django.core.management.base import BaseCommand
from django.db import transaction
from django.utils import timezone
from PIL import Image, ImageDraw, ImageFilter, ImageFont

from apps.catalog.models import (
    Attribute,
    AttributeValue,
    Brand,
    Category,
    Product,
    ProductImage,
    ProductVariant,
    Tag,
)
from apps.content.models import Banner
from apps.stories.models import Story, StorySlide

# ---- Visual palette --------------------------------------------------------
# Soft cosmetic-style backgrounds and accents
PALETTE = [
    ("#FCEFF0", "#D63D5D"),  # rose
    ("#F4ECF7", "#8E44AD"),  # lavender
    ("#E8F4F1", "#16A085"),  # mint
    ("#FFF4E0", "#E67E22"),  # peach
    ("#EAF2F8", "#2980B9"),  # blue
    ("#FDF2E9", "#D35400"),  # apricot
    ("#F5EEF8", "#A569BD"),  # mauve
    ("#FDEBD0", "#B7950B"),  # gold
]

CATEGORIES = [
    ("Skincare",   "🧴", ["Moisturizers", "Serums", "Cleansers", "Sunscreen", "Toners"]),
    ("Makeup",     "💄", ["Lips", "Eyes", "Face", "Brows"]),
    ("Hair Care",  "💇", ["Shampoo", "Conditioner", "Hair Masks", "Styling"]),
    ("Fragrance",  "🌸", ["Women", "Men", "Unisex"]),
    ("Body Care",  "🧖", ["Body Lotions", "Hand Cream", "Soaps"]),
    ("Mother & Baby", "👶", ["Baby Skincare", "Baby Bath"]),
    ("Men",        "🧔", ["Shaving", "Aftershave", "Men's Fragrance"]),
    ("Tools",      "🪞", ["Brushes", "Mirrors", "Sponges"]),
]

BRANDS = ["Lumière", "Verdé", "AquaGlow", "Vellum", "Bloom & Co.", "Noctura",
          "Rosae", "Astra Botanica", "Soleil", "Kalon"]

TAGS = ["new", "best-seller", "vegan", "fragrance-free", "sensitive-skin",
        "limited", "clean-beauty", "cruelty-free"]

PRODUCTS = [
    ("Hydrating Glow Serum",   "Skincare", "Serums",       "AquaGlow",      "29.90", "39.90"),
    ("Velvet Matte Lipstick",  "Makeup",   "Lips",         "Lumière",       "18.00", None),
    ("Botanical Cleansing Gel","Skincare", "Cleansers",    "Verdé",         "22.00", None),
    ("Mineral Sunscreen SPF50","Skincare", "Sunscreen",    "AquaGlow",      "26.50", "32.00"),
    ("Repair Hair Mask",       "Hair Care","Hair Masks",   "Vellum",        "24.00", None),
    ("Citrus Bloom EDP",       "Fragrance","Women",        "Bloom & Co.",   "59.00", "75.00"),
    ("Smoothing Conditioner",  "Hair Care","Conditioner",  "Vellum",        "17.00", None),
    ("Nightshade Eye Cream",   "Skincare", "Serums",       "Noctura",       "34.00", "44.00"),
    ("Rose Hand Cream",        "Body Care","Hand Cream",   "Bloom & Co.",   "9.50",  None),
    ("Volumizing Mascara",     "Makeup",   "Eyes",         "Lumière",       "21.00", None),
    ("Daily Vitamin C Serum",  "Skincare", "Serums",       "AquaGlow",      "32.00", "40.00"),
    ("Sheer Foundation Drops", "Makeup",   "Face",         "Lumière",       "28.00", None),
    ("Argan Hair Oil",         "Hair Care","Styling",      "Vellum",        "19.00", "26.00"),
    ("Hydrating Toner",        "Skincare", "Toners",       "Verdé",         "16.00", None),
    ("Lip Gloss Plump",        "Makeup",   "Lips",         "Rosae",         "14.00", None),
    ("Botanical Body Butter",  "Body Care","Body Lotions", "Astra Botanica","21.50", "28.00"),
    ("Ocean Breeze Cologne",   "Fragrance","Men",          "Soleil",        "49.00", None),
    ("Brow Sculpt Pencil",     "Makeup",   "Brows",        "Lumière",       "16.00", None),
    ("Gentle Foam Cleanser",   "Skincare", "Cleansers",    "Kalon",         "18.00", None),
    ("Repairing Night Cream",  "Skincare", "Moisturizers", "Noctura",       "38.00", "48.00"),
]

STORIES = [
    ("Skincare 101",     "Skincare", "Build your daily routine in 6 simple steps."),
    ("New Arrivals",     "Makeup",   "Fresh drops from your favourite brands."),
    ("Summer Edit",      "Fragrance","Light, breezy scents for warm days."),
    ("Hair Heroes",      "Hair Care","The masks our customers can't stop reordering."),
    ("Gift Guide",       "Body Care","Beautiful presents under $30."),
]

BANNERS = [
    ("hero",  "Summer Glow Edit",    "Up to 40% off radiance essentials",  "/products?on_sale=true"),
    ("hero",  "New Arrivals",        "Discover this season's drops",       "/products?featured=true"),
    ("hero",  "Free Shipping over $50", "On every order, every day",       "/products"),
    ("strip", "Authentic guarantee", "100% genuine products",              "/pages/about"),
    ("strip", "Easy returns",        "30-day money-back policy",           "/pages/returns"),
    ("strip", "Cash on delivery",    "Pay only when it arrives",           "/pages/faq"),
    ("category", "Skincare Bestsellers","Trusted by 50k+ customers",       "/products?category=skincare"),
    ("category", "Fragrance Discovery","Sample 5 scents for $10",          "/products?category=fragrance"),
]


# ---- Image generators ------------------------------------------------------
def _font(size: int) -> ImageFont.FreeTypeFont | ImageFont.ImageFont:
    """Try to load a clean font; fall back to PIL's default if unavailable."""
    for path in (
        "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf",
        "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf",
        "C:/Windows/Fonts/segoeuib.ttf",
        "C:/Windows/Fonts/arial.ttf",
    ):
        if Path(path).exists():
            return ImageFont.truetype(path, size)
    return ImageFont.load_default()


def _gradient(size: tuple[int, int], top_hex: str, bottom_hex: str) -> Image.Image:
    def hx(h: str) -> tuple[int, int, int]:
        h = h.lstrip("#")
        return tuple(int(h[i : i + 2], 16) for i in (0, 2, 4))  # type: ignore[return-value]

    w, h = size
    top, bot = hx(top_hex), hx(bottom_hex)
    img = Image.new("RGB", size, top)
    draw = ImageDraw.Draw(img)
    for y in range(h):
        t = y / h
        r = int(top[0] * (1 - t) + bot[0] * t)
        g = int(top[1] * (1 - t) + bot[1] * t)
        b = int(top[2] * (1 - t) + bot[2] * t)
        draw.line([(0, y), (w, y)], fill=(r, g, b))
    return img


# Curated Unsplash photo IDs of cosmetic/beauty products (free, hotlinkable).
# Format: https://images.unsplash.com/photo-{id}?w=800&h=800&fit=crop
UNSPLASH_PRODUCT_IDS = [
    "1522335789203-aaa5fbdd1b85", "1571781926291-c477ebfd024b",
    "1556228720-195a672e8a03", "1556228453-efd6c1ff04f6",
    "1612817288484-6f916006741a", "1620916566398-39f1143ab7be",
    "1583241475880-083f84372725", "1599733589046-9bb73e0ad6c5",
    "1631730486572-226d1f595b68", "1608248543803-ba4f8c70ae0b",
    "1583209814683-c023dd293cc6", "1586495777744-4413f21062fa",
    "1591019479261-1a103585c559", "1598440947619-2c35fc9aa908",
    "1607602132700-068258431c6c", "1596462502278-27bfdc403348",
    "1617220376264-c0f2c43c92a8", "1631729371254-42c2892f0e6e",
    "1502163140606-888448ae8cfe", "1570194065650-d99fb4bedf0a",
]

UNSPLASH_STORY_IDS = [
    "1522335789203-aaa5fbdd1b85", "1571781926291-c477ebfd024b",
    "1583241475880-083f84372725", "1612817288484-6f916006741a",
    "1596462502278-27bfdc403348",
]

UNSPLASH_BANNER_IDS = [
    "1522335789203-aaa5fbdd1b85", "1631729371254-42c2892f0e6e",
    "1591019479261-1a103585c559", "1612817288484-6f916006741a",
    "1583241475880-083f84372725", "1631730486572-226d1f595b68",
    "1598440947619-2c35fc9aa908", "1556228453-efd6c1ff04f6",
]


def _fetch(url: str, timeout: int = 12) -> bytes | None:
    try:
        req = urllib.request.Request(url, headers={"User-Agent": "beauty-seed/1.0"})
        with urllib.request.urlopen(req, timeout=timeout) as r:
            data = r.read()
        return data if data and len(data) > 1024 else None
    except (urllib.error.URLError, urllib.error.HTTPError, TimeoutError, OSError):
        return None


def _unsplash(photo_id: str, w: int = 800, h: int = 800) -> bytes | None:
    return _fetch(f"https://images.unsplash.com/photo-{photo_id}?w={w}&h={h}&fit=crop&q=80")


def _picsum(seed: str, w: int = 800, h: int = 800) -> bytes | None:
    return _fetch(f"https://picsum.photos/seed/{urllib.parse.quote(seed)}/{w}/{h}")


def make_product_image(name: str, brand: str, idx: int = 0) -> ContentFile:
    """Real photo from Unsplash; falls back to Picsum then a PIL placeholder."""
    pid = UNSPLASH_PRODUCT_IDS[
        (hash(name) + idx) % len(UNSPLASH_PRODUCT_IDS)
    ]
    blob = _unsplash(pid) or _picsum(f"{name}-{idx}")
    if blob:
        return ContentFile(blob, name=f"product-{_slug(name)}-{idx}.jpg")
    return _make_product_placeholder(name, brand)


def _make_product_placeholder(name: str, brand: str) -> ContentFile:
    """Stylised offline fallback if image hosts are unreachable."""
    bg, accent = random.choice(PALETTE)
    img = _gradient((600, 600), bg, _lighten(bg, 0.7))
    draw = ImageDraw.Draw(img, "RGBA")

    # Stylised 'product' silhouette
    cx, cy = 300, 320
    draw.rounded_rectangle([cx - 90, cy - 160, cx + 90, cy + 120], radius=22,
                           fill=accent + "EE")
    draw.rounded_rectangle([cx - 40, cy - 200, cx + 40, cy - 160], radius=10,
                           fill=_darken(accent, 0.25) + "EE")
    # subtle highlight
    draw.rounded_rectangle([cx - 80, cy - 150, cx - 60, cy + 100], radius=10,
                           fill="#FFFFFF55")

    # Brand chip
    chip_font = _font(20)
    chip_text = brand.upper()
    bbox = draw.textbbox((0, 0), chip_text, font=chip_font)
    chip_w = bbox[2] - bbox[0] + 24
    draw.rounded_rectangle([300 - chip_w // 2, 40, 300 + chip_w // 2, 80],
                           radius=16, fill="#FFFFFFAA")
    draw.text((300 - (bbox[2] - bbox[0]) // 2, 50), chip_text,
              fill=_darken(accent, 0.4), font=chip_font)

    # Product name (wrap)
    name_font = _font(30)
    words, lines, cur = name.split(), [], ""
    for w in words:
        cand = (cur + " " + w).strip()
        if draw.textlength(cand, font=name_font) > 480 and cur:
            lines.append(cur); cur = w
        else:
            cur = cand
    if cur:
        lines.append(cur)
    y = 500
    for line in lines[:2]:
        bbox = draw.textbbox((0, 0), line, font=name_font)
        draw.text((300 - (bbox[2] - bbox[0]) // 2, y), line,
                  fill=_darken(accent, 0.5), font=name_font)
        y += 36

    return _to_file(img, f"product-{_slug(name)}.jpg")


def make_brand_logo(name: str) -> ContentFile:
    """A clean wordmark on a soft background — looks like a real brand logo."""
    bg, accent = random.choice(PALETTE)
    img = Image.new("RGB", (320, 320), bg)
    draw = ImageDraw.Draw(img)
    # subtle inner circle
    draw.ellipse([30, 30, 290, 290], outline=accent, width=3)
    # initials small at top
    small_font = _font(16)
    initials = "".join(part[0] for part in name.replace(".", "").split()[:2]).upper()
    draw.text((160 - draw.textlength(initials, font=small_font) / 2, 80),
              initials, fill=accent, font=small_font)
    # full wordmark
    word_font = _font(28)
    main = name.replace(" & Co.", "").replace("Astra Botanica", "Astra")
    draw.text((160 - draw.textlength(main, font=word_font) / 2, 140),
              main, fill=_darken(accent, 0.3), font=word_font)
    # small flourish underneath
    draw.line([(120, 195), (200, 195)], fill=accent, width=2)
    draw.text((160 - draw.textlength("EST. 2010", font=small_font) / 2, 210),
              "EST. 2010", fill=accent, font=small_font)
    return _to_file(img, f"brand-{_slug(name)}.png", fmt="PNG")


CATEGORY_IMAGE_IDS = {
    "Skincare":      "1556228720-195a672e8a03",
    "Makeup":        "1586495777744-4413f21062fa",
    "Hair Care":     "1522335789203-aaa5fbdd1b85",
    "Fragrance":     "1591019479261-1a103585c559",
    "Body Care":     "1608248543803-ba4f8c70ae0b",
    "Mother & Baby": "1583241475880-083f84372725",
    "Men":           "1596462502278-27bfdc403348",
    "Tools":         "1607602132700-068258431c6c",
}


def make_category_icon(emoji: str, name: str) -> ContentFile:
    """Real product photo cropped into a circle-ready square."""
    pid = CATEGORY_IMAGE_IDS.get(name, UNSPLASH_PRODUCT_IDS[hash(name) % len(UNSPLASH_PRODUCT_IDS)])
    blob = _unsplash(pid, 240, 240) or _picsum(f"cat-{name}", 240, 240)
    if blob:
        return ContentFile(blob, name=f"category-{_slug(name)}.jpg")
    # Fallback: emoji on pastel
    bg, accent = random.choice(PALETTE)
    img = Image.new("RGB", (240, 240), bg)
    draw = ImageDraw.Draw(img)
    draw.ellipse([10, 10, 230, 230], fill="white")
    font = _font(96)
    draw.text((120 - draw.textlength(emoji, font=font) / 2, 60),
              emoji, fill=accent, font=font)
    return _to_file(img, f"category-{_slug(name)}.png", fmt="PNG")


def make_story_cover(title: str) -> ContentFile:
    pid = UNSPLASH_STORY_IDS[hash(title) % len(UNSPLASH_STORY_IDS)]
    blob = _unsplash(pid, 400, 400) or _picsum(f"story-cover-{title}", 400, 400)
    if blob:
        return ContentFile(blob, name=f"story-cover-{_slug(title)}.jpg")
    bg, accent = random.choice(PALETTE)
    img = _gradient((400, 400), bg, accent)
    draw = ImageDraw.Draw(img)
    font = _font(34)
    words = title.split()
    text = "\n".join([" ".join(words[:2]), " ".join(words[2:])]) if len(words) > 2 else title
    bbox = draw.multiline_textbbox((0, 0), text, font=font, align="center")
    draw.multiline_text((200 - (bbox[2] - bbox[0]) // 2,
                         200 - (bbox[3] - bbox[1]) // 2),
                        text, fill="white", font=font, align="center")
    return _to_file(img, f"story-cover-{_slug(title)}.jpg")


def make_story_slide(title: str, idx: int) -> ContentFile:
    pid = UNSPLASH_STORY_IDS[(hash(title) + idx) % len(UNSPLASH_STORY_IDS)]
    blob = _unsplash(pid, 720, 1280) or _picsum(f"{title}-slide-{idx}", 720, 1280)
    if blob:
        return ContentFile(blob, name=f"story-slide-{_slug(title)}-{idx}.jpg")
    bg, accent = random.choice(PALETTE)
    img = _gradient((720, 1280), bg, accent)
    draw = ImageDraw.Draw(img)
    big_font = _font(64)
    small_font = _font(28)
    bbox = draw.textbbox((0, 0), title, font=big_font)
    draw.text((360 - (bbox[2] - bbox[0]) // 2, 540), title,
              fill="white", font=big_font)
    draw.text((360 - 60, 640), f"Slide {idx}", fill="white", font=small_font)
    return _to_file(img, f"story-slide-{_slug(title)}-{idx}.jpg")


def make_banner_image(title: str, placement: str) -> ContentFile:
    size = (1600, 600) if placement == "hero" else (1200, 360)
    pid = UNSPLASH_BANNER_IDS[hash(title) % len(UNSPLASH_BANNER_IDS)]
    blob = _unsplash(pid, *size) or _picsum(f"banner-{title}", *size)
    if blob:
        return ContentFile(blob, name=f"banner-{_slug(title)}.jpg")
    bg, accent = random.choice(PALETTE)
    img = _gradient(size, bg, accent)
    img = img.filter(ImageFilter.GaussianBlur(radius=0.5))
    draw = ImageDraw.Draw(img)
    title_font = _font(72 if placement == "hero" else 56)
    bbox = draw.textbbox((0, 0), title, font=title_font)
    draw.text((size[0] // 2 - (bbox[2] - bbox[0]) // 2,
               size[1] // 2 - (bbox[3] - bbox[1]) // 2),
              title, fill="white", font=title_font)
    return _to_file(img, f"banner-{_slug(title)}.jpg")


# ---- Color & file utilities ------------------------------------------------
def _lighten(hex_: str, amount: float) -> str:
    h = hex_.lstrip("#")
    r, g, b = (int(h[i : i + 2], 16) for i in (0, 2, 4))
    r = int(r + (255 - r) * amount)
    g = int(g + (255 - g) * amount)
    b = int(b + (255 - b) * amount)
    return f"#{r:02x}{g:02x}{b:02x}"


def _darken(hex_: str, amount: float) -> str:
    h = hex_.lstrip("#")
    r, g, b = (int(h[i : i + 2], 16) for i in (0, 2, 4))
    return f"#{int(r * (1 - amount)):02x}{int(g * (1 - amount)):02x}{int(b * (1 - amount)):02x}"


def _slug(s: str) -> str:
    return "".join(c if c.isalnum() else "-" for c in s.lower())[:40]


def _to_file(img: Image.Image, filename: str, fmt: str = "JPEG") -> ContentFile:
    buf = BytesIO()
    img.save(buf, format=fmt, quality=85)
    return ContentFile(buf.getvalue(), name=filename)


# ---- Command ---------------------------------------------------------------
class Command(BaseCommand):
    help = "Seed the database with a rich demo dataset (images, stories, banners)."

    def add_arguments(self, parser):
        parser.add_argument("--clean", action="store_true",
                            help="Delete existing demo data first.")

    @transaction.atomic
    def handle(self, *args, **opts):
        random.seed(42)  # reproducible images

        if opts["clean"]:
            self.stdout.write("Cleaning previous demo data...")
            Product.objects.all().delete()
            Category.objects.all().delete()
            Brand.objects.all().delete()
            Tag.objects.all().delete()
            Story.objects.all().delete()
            Banner.objects.all().delete()

        # Categories
        category_map: dict[str, Category] = {}
        for sort_order, (name, emoji, subs) in enumerate(CATEGORIES):
            parent, _ = Category.objects.get_or_create(
                name=name, defaults={"sort_order": sort_order},
            )
            if not parent.icon:
                parent.icon.save(f"{name}.png", make_category_icon(emoji, name), save=True)
            category_map[name] = parent
            for sub_order, sub in enumerate(subs):
                child, _ = Category.objects.get_or_create(
                    name=sub, parent=parent, defaults={"sort_order": sub_order},
                )
                category_map[sub] = child

        # Brands
        brand_map: dict[str, Brand] = {}
        for name in BRANDS:
            brand, created = Brand.objects.get_or_create(
                name=name, defaults={"country": "France", "is_featured": True},
            )
            if created or not brand.logo:
                brand.logo.save(f"{name}.png", make_brand_logo(name), save=True)
            brand_map[name] = brand

        # Tags
        tag_map = {name: Tag.objects.get_or_create(name=name)[0] for name in TAGS}

        # Attribute
        volume, _ = Attribute.objects.get_or_create(
            name="Volume", code="volume", defaults={"kind": Attribute.Kind.TEXT},
        )
        for ml in ("30ml", "50ml", "100ml"):
            AttributeValue.objects.get_or_create(attribute=volume, value=ml)

        # Products
        created_count = 0
        for name, _parent, sub, brand_name, price, compare in PRODUCTS:
            product, created = Product.objects.get_or_create(
                name=name,
                defaults={
                    "short_description": f"Premium {sub.lower()} from {brand_name}.",
                    "description": (
                        f"{name} — a clean-formula, professional-grade product from "
                        f"{brand_name}. Dermatologist-tested. Vegan. Cruelty-free."
                    ),
                    "category": category_map[sub],
                    "brand": brand_map[brand_name],
                    "status": Product.Status.ACTIVE,
                    "is_featured": True,
                    "published_at": timezone.now(),
                },
            )
            if created:
                created_count += 1
                product.tags.add(tag_map["new"], tag_map["best-seller"])
                if compare:
                    product.tags.add(tag_map["limited"])

                sku = _slug(name)[:30]
                variant = ProductVariant.objects.create(
                    product=product,
                    sku=f"{sku}-50",
                    name="50ml",
                    price=Decimal(price),
                    compare_at_price=Decimal(compare) if compare else None,
                    stock=random.randint(8, 60),
                    is_default=True,
                )
                # also a smaller variant
                ProductVariant.objects.create(
                    product=product,
                    sku=f"{sku}-30",
                    name="30ml",
                    price=(Decimal(price) * Decimal("0.7")).quantize(Decimal("0.01")),
                    stock=random.randint(5, 30),
                )

                # Three product images per product
                for i in range(3):
                    img_file = make_product_image(name, brand_name, idx=i)
                    ProductImage.objects.create(
                        product=product, image=img_file,
                        alt=name, sort_order=i, is_primary=(i == 0),
                    )
                # fake "popularity"
                product.rating_count = random.randint(8, 240)
                product.rating_avg = Decimal(random.uniform(3.8, 5.0)).quantize(Decimal("0.01"))
                product.save(update_fields=["rating_count", "rating_avg"])

        # Stories
        for sort_order, (title, _cat, summary) in enumerate(STORIES):
            story, created = Story.objects.get_or_create(
                title=title, defaults={"sort_order": sort_order, "is_active": True},
            )
            if created or not story.cover:
                story.cover.save(f"{title}.jpg", make_story_cover(title), save=True)
            if created:
                for idx in range(3):
                    StorySlide.objects.create(
                        story=story,
                        media_kind=StorySlide.MediaKind.IMAGE,
                        image=make_story_slide(title, idx + 1),
                        caption=summary if idx == 0 else f"{title} — slide {idx + 1}",
                        cta_label="Shop now",
                        cta_url="/products?featured=true",
                        duration_seconds=4,
                        sort_order=idx,
                    )

        # Banners
        for sort_order, (placement, title, subtitle, cta) in enumerate(BANNERS):
            banner, created = Banner.objects.get_or_create(
                title=title, placement=placement,
                defaults={
                    "subtitle": subtitle,
                    "cta_label": "Shop now",
                    "cta_url": cta,
                    "sort_order": sort_order,
                    "is_active": True,
                },
            )
            if created or not banner.image:
                banner.image.save(f"{title}.jpg", make_banner_image(title, placement), save=True)

        self.stdout.write(self.style.SUCCESS(
            f"Done. {Product.objects.count()} products / "
            f"{Brand.objects.count()} brands / "
            f"{Category.objects.count()} categories / "
            f"{Story.objects.count()} stories / "
            f"{Banner.objects.count()} banners "
            f"(this run created {created_count} new products)."
        ))
