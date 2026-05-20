import type { MetadataRoute } from "next";

import { api, SITE_ORIGIN } from "@/lib/api";
import type { Brand, Category, Paginated, ProductListItem } from "@/types";

// Build the sitemap on demand, not at compile time. Otherwise Next.js
// pre-renders it once during `npm run build` — and in our setup that happens
// before the backend has been seeded, so the sitemap ships empty.
// Generating per-request adds < 100 ms (results are paginated + the API is
// Redis-cached) and guarantees a fresh URL list for every crawler hit.
export const dynamic = "force-dynamic";
export const revalidate = 0;

const STATIC_PATHS: { path: string; priority: number; changeFrequency: "daily" | "weekly" | "monthly" }[] = [
  { path: "/",            priority: 1.0, changeFrequency: "daily"   },
  { path: "/products",    priority: 0.9, changeFrequency: "daily"   },
  { path: "/categories",  priority: 0.8, changeFrequency: "weekly"  },
  { path: "/brands",      priority: 0.7, changeFrequency: "weekly"  },
  { path: "/pages/about",   priority: 0.5, changeFrequency: "monthly" },
  { path: "/pages/contact", priority: 0.4, changeFrequency: "monthly" },
  { path: "/pages/faq",     priority: 0.4, changeFrequency: "monthly" },
  { path: "/pages/shipping",priority: 0.4, changeFrequency: "monthly" },
  { path: "/pages/returns", priority: 0.4, changeFrequency: "monthly" },
  { path: "/pages/privacy", priority: 0.3, changeFrequency: "monthly" },
  { path: "/pages/terms",   priority: 0.3, changeFrequency: "monthly" },
];

async function safe<T>(p: Promise<T>, fallback: T): Promise<T> {
  try { return await p; } catch { return fallback; }
}

/** Walks the MPTT category tree and yields every node as `{slug, lastmod}`. */
function flattenCategories(tree: Category[]): { slug: string; lastmod?: string }[] {
  const out: { slug: string; lastmod?: string }[] = [];
  const walk = (node: Category) => {
    out.push({ slug: node.slug });
    node.children?.forEach(walk);
  };
  tree.forEach(walk);
  return out;
}

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const now = new Date();

  // Pull every active product. We page through up to 5,000 — adequate for a
  // small/mid catalog; for larger catalogs the sitemap should be paginated
  // (one file per page using `generateSitemaps`).
  const products: ProductListItem[] = [];
  let page = 1;
  while (page <= 50) {
    const res = await safe(
      api.get<Paginated<ProductListItem>>("/catalog/products/", {
        params: { page, page_size: 100 },
        auth: false,
        revalidate: 3600,
      }),
      { results: [] as ProductListItem[], next: null } as Paginated<ProductListItem>,
    );
    products.push(...res.results);
    if (!res.next) break;
    page++;
  }

  const [categoryTree, brands] = await Promise.all([
    safe(api.get<Category[]>("/catalog/categories/tree/", { auth: false, revalidate: 3600 }), []),
    safe(api.get<Paginated<Brand>>("/catalog/brands/", { auth: false, revalidate: 3600 }), {
      results: [] as Brand[],
    } as Paginated<Brand>),
  ]);

  const staticEntries: MetadataRoute.Sitemap = STATIC_PATHS.map(({ path, priority, changeFrequency }) => ({
    url: SITE_ORIGIN + path,
    lastModified: now,
    changeFrequency,
    priority,
  }));

  const productEntries: MetadataRoute.Sitemap = products.map((p) => ({
    url: `${SITE_ORIGIN}/products/${p.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.8,
  }));

  const categoryEntries: MetadataRoute.Sitemap = flattenCategories(categoryTree).map((c) => ({
    url: `${SITE_ORIGIN}/products?category=${c.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.6,
  }));

  const brandEntries: MetadataRoute.Sitemap = brands.results.map((b) => ({
    url: `${SITE_ORIGIN}/products?brand=${b.slug}`,
    lastModified: now,
    changeFrequency: "weekly",
    priority: 0.5,
  }));

  return [...staticEntries, ...productEntries, ...categoryEntries, ...brandEntries];
}
