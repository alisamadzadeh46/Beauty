import type { Metadata } from "next";

import { ProductsClient } from "./ProductsClient";
import { api, SITE_ORIGIN } from "@/lib/api";
import type { Brand, Category, Paginated, ProductListItem } from "@/types";

export const revalidate = 300;

const PAGE_SIZE = 20;

async function loadCategory(slug: string): Promise<Category | null> {
  try {
    return await api.get<Category>(`/catalog/categories/${slug}/`, { auth: false, revalidate: 600 });
  } catch {
    return null;
  }
}

async function loadBrand(slug: string): Promise<Brand | null> {
  try {
    return await api.get<Brand>(`/catalog/brands/${slug}/`, { auth: false, revalidate: 600 });
  } catch {
    return null;
  }
}

async function loadInitialProducts(
  searchParams: Record<string, string | string[] | undefined>,
): Promise<Paginated<ProductListItem>> {
  const params: Record<string, string> = { page: "1", page_size: String(PAGE_SIZE) };
  for (const [k, v] of Object.entries(searchParams)) {
    if (typeof v === "string") params[k] = v;
  }
  try {
    return await api.get<Paginated<ProductListItem>>("/catalog/products/", {
      params,
      auth: false,
      revalidate: 300,
    });
  } catch {
    return { count: 0, page: 1, page_size: PAGE_SIZE, total_pages: 0, next: null, previous: null, results: [] };
  }
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}): Promise<Metadata> {
  const categorySlug = typeof searchParams.category === "string" ? searchParams.category : null;
  const brandSlug = typeof searchParams.brand === "string" ? searchParams.brand : null;
  const onSale = searchParams.on_sale === "true";
  const featured = searchParams.featured === "true";

  let title = "All products";
  let description = "Browse our complete catalog of beauty, skincare and cosmetics.";
  let canonical = `${SITE_ORIGIN}/products`;

  if (categorySlug) {
    const cat = await loadCategory(categorySlug);
    if (cat) {
      title = `${cat.name}`;
      description = cat.description || `Shop the best ${cat.name.toLowerCase()} products from premium brands. Authentic, fast delivery, easy returns.`;
      canonical = `${SITE_ORIGIN}/products?category=${cat.slug}`;
    }
  } else if (brandSlug) {
    const brand = await loadBrand(brandSlug);
    if (brand) {
      title = `${brand.name} — all products`;
      description = brand.description || `Discover the full ${brand.name} collection. Genuine, dermatologist-tested, with fast delivery.`;
      canonical = `${SITE_ORIGIN}/products?brand=${brand.slug}`;
    }
  } else if (onSale) {
    title = "On sale";
    description = "Save big on cosmetics, skincare and fragrance. Daily-refreshed deals — limited time only.";
    canonical = `${SITE_ORIGIN}/products?on_sale=true`;
  } else if (featured) {
    title = "Featured";
    description = "Hand-picked favourites from our beauty editors.";
    canonical = `${SITE_ORIGIN}/products?featured=true`;
  }

  return {
    title,
    description,
    alternates: { canonical },
    openGraph: { title, description, url: canonical, type: "website", siteName: "Beauty" },
  };
}

function itemListJsonLd(products: ProductListItem[], title: string): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "ItemList",
    name: title,
    numberOfItems: products.length,
    itemListElement: products.map((p, i) => ({
      "@type": "ListItem",
      position: i + 1,
      url: `${SITE_ORIGIN}/products/${p.slug}`,
      name: p.name,
    })),
  };
}

export default async function ProductsPage({
  searchParams,
}: {
  searchParams: Record<string, string | string[] | undefined>;
}) {
  const initial = await loadInitialProducts(searchParams);
  const categorySlug = typeof searchParams.category === "string" ? searchParams.category : null;
  const brandSlug = typeof searchParams.brand === "string" ? searchParams.brand : null;

  let heading = "Shop";
  if (categorySlug) {
    const cat = await loadCategory(categorySlug);
    heading = cat?.name ?? "Shop";
  } else if (brandSlug) {
    const brand = await loadBrand(brandSlug);
    heading = brand?.name ?? "Shop";
  } else if (searchParams.on_sale === "true") {
    heading = "On sale";
  } else if (searchParams.featured === "true") {
    heading = "Featured";
  }

  return (
    <div className="container-page py-8">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(itemListJsonLd(initial.results, heading)),
        }}
      />
      <h1 className="mb-6 font-display text-3xl">{heading}</h1>
      <ProductsClient initial={initial} />
    </div>
  );
}
