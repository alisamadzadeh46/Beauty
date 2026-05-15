import Link from "next/link";

import { BrandShowcase } from "@/components/BrandShowcase";
import { CategoryIcons } from "@/components/CategoryIcons";
import { HeroSlider } from "@/components/HeroSlider";
import { ProductCard } from "@/components/ProductCard";
import { ProductRow } from "@/components/ProductRow";
import { RoutineGuide } from "@/components/RoutineGuide";
import { StoriesBar } from "@/components/StoriesBar";
import { TrustBadges } from "@/components/TrustBadges";
import {
  fetchBanners,
  fetchBestSellers,
  fetchBrands,
  fetchFeatured,
  fetchOnSale,
  fetchTopCategories,
} from "@/lib/queries";

async function safe<T>(p: Promise<T>, fallback: T): Promise<T> {
  try { return await p; } catch { return fallback; }
}

export default async function HomePage() {
  const [
    heroBanners,
    stripBanners,
    categories,
    brands,
    featured,
    bestSellers,
    onSale,
  ] = await Promise.all([
    safe(fetchBanners("hero").then((r) => r.results), []),
    safe(fetchBanners("category").then((r) => r.results), []),
    safe(fetchTopCategories(), []),
    safe(fetchBrands().then((r) => r.results), []),
    safe(fetchFeatured(), []),
    safe(fetchBestSellers(), []),
    safe(fetchOnSale(), []),
  ]);

  return (
    <>
      <StoriesBar />
      <HeroSlider banners={heroBanners} />
      <TrustBadges />
      <CategoryIcons categories={categories} />

      {onSale.length > 0 && (
        <ProductRow
          title="On sale now"
          subtitle="Deals refreshed daily — grab them before they're gone."
          href="/products?on_sale=true"
          products={onSale}
          variant="flash"
        />
      )}

      <ProductRow
        title="New &amp; featured"
        subtitle="Fresh picks our buyers can't stop talking about."
        href="/products?featured=true"
        products={featured}
      />

      {/* Editorial split: routine + best-sellers grid */}
      <RoutineGuide />

      {/* Big product grid */}
      <section className="container-page mt-12">
        <div className="mb-5 flex items-end justify-between">
          <div>
            <h2 className="section-title">Best sellers</h2>
            <p className="mt-1 text-sm text-ink-500">Most-loved by 50,000+ customers.</p>
          </div>
          <Link href="/products?ordering=-rating_count" className="text-sm font-medium text-brand-700 hover:underline">
            View all →
          </Link>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
          {bestSellers.slice(0, 10).map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>

      {/* Category banners */}
      {stripBanners.length > 0 && (
        <section className="container-page mt-12">
          <div className="grid gap-4 sm:grid-cols-2">
            {stripBanners.slice(0, 2).map((b) => (
              <Link
                key={b.id}
                href={b.cta_url || "/products"}
                className="group relative block overflow-hidden rounded-2xl shadow-soft"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={b.image}
                  alt={b.title}
                  className="h-52 w-full object-cover transition duration-700 group-hover:scale-105"
                />
                <div className="absolute inset-0 flex flex-col justify-center bg-gradient-to-r from-black/55 via-black/15 to-transparent p-6 text-white">
                  <h3 className="font-display text-2xl font-semibold drop-shadow sm:text-3xl">
                    {b.title}
                  </h3>
                  <p className="mt-1 text-sm">{b.subtitle}</p>
                  <span className="mt-4 inline-flex w-fit items-center rounded-full bg-white px-4 py-1.5 text-xs font-semibold text-ink-900">
                    Shop now →
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      <BrandShowcase brands={brands} />

      {/* Editorial close */}
      <section className="container-page mt-12">
        <div className="rounded-3xl bg-ink-900 px-6 py-12 text-center text-white sm:px-12 sm:py-16">
          <span className="pill bg-white/10 text-white">For your skin, hair, and self</span>
          <h2 className="mx-auto mt-3 max-w-2xl font-display text-3xl font-semibold sm:text-4xl">
            Discover beauty that's clean, effective, and ethically sourced.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm text-white/80">
            We curate every product so you don't have to. Cruelty-free, dermatologist-vetted,
            and shipped fast — anywhere in the country.
          </p>
          <Link href="/products" className="mt-7 inline-flex rounded-full bg-white px-6 py-2.5 text-sm font-semibold text-ink-900 transition hover:bg-brand-50">
            Start shopping →
          </Link>
        </div>
      </section>
    </>
  );
}
