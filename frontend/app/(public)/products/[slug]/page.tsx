import type { Metadata } from "next";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { notFound } from "next/navigation";

import { ProductDetailClient } from "./ProductDetailClient";
import { absoluteMediaUrl, SITE_ORIGIN } from "@/lib/api";
import { fetchProductSEO } from "@/lib/queries";
import type { ProductDetail } from "@/types";

/**
 * The product page renders fully on the server with ISR (revalidate every
 * 10 min). The HTML includes name, description, breadcrumbs, JSON-LD, OG tags
 * — everything Googlebot needs to index and produce a Rich Result. Interaction
 * (variant picker, add to cart, tabs) lives in `ProductDetailClient`.
 */
export const revalidate = 600;

async function loadProduct(slug: string): Promise<ProductDetail | null> {
  try {
    return await fetchProductSEO(slug);
  } catch {
    return null;
  }
}

export async function generateMetadata({
  params,
}: {
  params: { slug: string };
}): Promise<Metadata> {
  const product = await loadProduct(params.slug);
  if (!product) {
    return { title: "Product not found", robots: { index: false, follow: false } };
  }

  const title = `${product.name} — ${product.brand.name}`;
  const description =
    product.short_description ||
    `Buy ${product.name} from ${product.brand.name}. Authentic, dermatologist-tested, fast delivery.`;
  const ogImage = absoluteMediaUrl(product.images[0]?.image);
  const canonical = `${SITE_ORIGIN}/products/${product.slug}`;

  return {
    title,
    description: description.slice(0, 158),
    alternates: { canonical },
    openGraph: {
      type: "website",
      title,
      description,
      url: canonical,
      siteName: "Beauty",
      images: ogImage ? [{ url: ogImage, width: 800, height: 800, alt: product.name }] : undefined,
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: ogImage ? [ogImage] : undefined,
    },
    other: {
      "product:brand": product.brand.name,
      "product:availability":
        product.variants.some((v) => v.in_stock) ? "in stock" : "out of stock",
      "product:condition": "new",
      "product:price:amount": String(product.variants[0]?.price ?? ""),
      "product:price:currency": "USD",
    },
  };
}

function productJsonLd(p: ProductDetail): Record<string, unknown> {
  const defaultVariant = p.variants.find((v) => v.is_default) || p.variants[0];
  const offers = p.variants.map((v) => ({
    "@type": "Offer",
    sku: v.sku,
    price: Number(v.price).toFixed(2),
    priceCurrency: "USD",
    availability: v.in_stock
      ? "https://schema.org/InStock"
      : "https://schema.org/OutOfStock",
    itemCondition: "https://schema.org/NewCondition",
    url: `${SITE_ORIGIN}/products/${p.slug}`,
    ...(v.compare_at_price && Number(v.compare_at_price) > Number(v.price)
      ? { priceValidUntil: new Date(Date.now() + 1000 * 60 * 60 * 24 * 30).toISOString().slice(0, 10) }
      : {}),
  }));

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    description: p.description || p.short_description,
    sku: defaultVariant?.sku,
    image: p.images.map((i) => absoluteMediaUrl(i.image)).filter(Boolean),
    brand: { "@type": "Brand", name: p.brand.name },
    category: p.category.name,
    offers:
      offers.length === 1
        ? offers[0]
        : {
            "@type": "AggregateOffer",
            priceCurrency: "USD",
            lowPrice: Math.min(...p.variants.map((v) => Number(v.price))).toFixed(2),
            highPrice: Math.max(...p.variants.map((v) => Number(v.price))).toFixed(2),
            offerCount: p.variants.length,
            offers,
          },
    ...(p.rating_count > 0 && {
      aggregateRating: {
        "@type": "AggregateRating",
        ratingValue: Number(p.rating_avg).toFixed(2),
        reviewCount: p.rating_count,
        bestRating: "5",
        worstRating: "1",
      },
    }),
  };
}

function breadcrumbsJsonLd(p: ProductDetail): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Home", item: SITE_ORIGIN },
      {
        "@type": "ListItem",
        position: 2,
        name: p.category.name,
        item: `${SITE_ORIGIN}/products?category=${p.category.slug}`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: p.brand.name,
        item: `${SITE_ORIGIN}/products?brand=${p.brand.slug}`,
      },
      {
        "@type": "ListItem",
        position: 4,
        name: p.name,
        item: `${SITE_ORIGIN}/products/${p.slug}`,
      },
    ],
  };
}

export default async function ProductPage({ params }: { params: { slug: string } }) {
  const product = await loadProduct(params.slug);
  if (!product) notFound();

  return (
    <>
      {/* JSON-LD structured data — invisible to users, gold for SEO. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd(product)) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbsJsonLd(product)) }}
      />

      {/* Visible breadcrumb — crawlable text, no JS required. */}
      <nav aria-label="Breadcrumb" className="container-page mt-6 flex items-center gap-1.5 text-xs text-ink-500">
        <Link href="/" className="hover:text-brand-700">Home</Link>
        <ChevronRight className="h-3 w-3" aria-hidden />
        <Link href={`/products?category=${product.category.slug}`} className="hover:text-brand-700">
          {product.category.name}
        </Link>
        <ChevronRight className="h-3 w-3" aria-hidden />
        <Link href={`/products?brand=${product.brand.slug}`} className="hover:text-brand-700">
          {product.brand.name}
        </Link>
        <ChevronRight className="h-3 w-3" aria-hidden />
        <span className="text-ink-700">{product.name}</span>
      </nav>

      <ProductDetailClient product={product} />
    </>
  );
}
