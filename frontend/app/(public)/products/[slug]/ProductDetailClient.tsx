"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  BadgeCheck,
  Banknote,
  Heart,
  Minus,
  Plus,
  RefreshCw,
  Share2,
  ShoppingBag,
  Star,
  Truck,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";

import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { imgSrc } from "@/lib/image";
import { addToCart, fetchReviews } from "@/lib/queries";
import { cn, formatPrice } from "@/lib/utils";
import type { ProductDetail } from "@/types";

const TABS = ["Description", "Ingredients", "How to use", "Reviews"] as const;
type Tab = (typeof TABS)[number];

/**
 * Interactive parts of the product page. The page.tsx server component handles
 * data fetching, metadata, and JSON-LD so search engines see the full product;
 * this component takes the same data and powers the variant picker, quantity,
 * cart/wishlist, gallery state, and tabs.
 */
export function ProductDetailClient({ product }: { product: ProductDetail }) {
  const { user } = useAuth();
  const qc = useQueryClient();
  const reviews = useQuery({
    queryKey: ["reviews", product.id],
    queryFn: () => fetchReviews(product.id),
  });

  const [variantId, setVariantId] = useState<number | null>(null);
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const [tab, setTab] = useState<Tab>("Description");
  const [added, setAdded] = useState(false);

  const selectedVariant =
    product.variants.find((v) => v.id === variantId) ||
    product.variants.find((v) => v.is_default) ||
    product.variants[0];
  const hasDiscount =
    selectedVariant?.compare_at_price &&
    Number(selectedVariant.compare_at_price) > Number(selectedVariant.price);

  const addMut = useMutation({
    mutationFn: () => addToCart(selectedVariant.id, qty),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["cart"] });
      setAdded(true);
      setTimeout(() => setAdded(false), 2500);
    },
  });

  const wishMut = useMutation({
    mutationFn: () => api.post("/wishlist/", { product_id: product.id }),
  });

  return (
    <>
      <div className="container-page mt-4 grid gap-10 lg:grid-cols-[1.1fr_1fr]">
        {/* ---- Gallery ---- */}
        <div className="flex gap-3 lg:gap-4">
          {product.images.length > 1 && (
            <div className="hidden flex-col gap-2 lg:flex">
              {product.images.map((img, i) => (
                <button
                  key={img.id}
                  onClick={() => setActiveImg(i)}
                  className={cn(
                    "h-20 w-20 shrink-0 overflow-hidden rounded-lg border-2 transition",
                    i === activeImg ? "border-brand-500" : "border-transparent hover:border-ink-200",
                  )}
                  aria-label={`View image ${i + 1}`}
                >
                  <Image
                    src={imgSrc(img.image)}
                    alt={img.alt || product.name}
                    width={80}
                    height={80}
                    sizes="80px"
                    quality={70}
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          )}

          <div className="flex-1">
            <div className="card relative aspect-square overflow-hidden bg-ink-50">
              {product.images[activeImg]?.image && (
                <Image
                  src={imgSrc(product.images[activeImg].image)}
                  alt={product.images[activeImg].alt || product.name}
                  fill
                  // First image is the LCP candidate on product pages.
                  priority={activeImg === 0}
                  sizes="(max-width: 1024px) 100vw, 640px"
                  quality={75}
                  className="object-cover"
                />
              )}
              {selectedVariant?.discount_percent && selectedVariant.discount_percent > 0 ? (
                <span className="absolute left-4 top-4 rounded-full bg-brand-600 px-3 py-1 text-sm font-semibold text-white shadow">
                  −{selectedVariant.discount_percent}% OFF
                </span>
              ) : null}
              <button
                className="absolute right-4 top-4 rounded-full bg-white/90 p-2 shadow hover:bg-white"
                aria-label="Share"
              >
                <Share2 className="h-4 w-4 text-ink-700" />
              </button>
            </div>

            {product.images.length > 1 && (
              <div className="mt-3 flex gap-2 overflow-x-auto lg:hidden">
                {product.images.map((img, i) => (
                  <button
                    key={img.id}
                    onClick={() => setActiveImg(i)}
                    className={cn(
                      "h-16 w-16 shrink-0 overflow-hidden rounded-md border-2",
                      i === activeImg ? "border-brand-500" : "border-ink-100",
                    )}
                    aria-label={`View image ${i + 1}`}
                  >
                    <Image
                      src={imgSrc(img.image)}
                      alt=""
                      width={64}
                      height={64}
                      sizes="64px"
                      quality={70}
                      className="h-full w-full object-cover"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* ---- Info column ---- */}
        <div>
          <Link
            href={`/products?brand=${product.brand.slug}`}
            className="inline-flex items-center gap-2 text-sm font-medium uppercase tracking-wide text-brand-700 hover:underline"
          >
            {product.brand.logo && (
              <Image
                src={imgSrc(product.brand.logo)}
                alt=""
                width={20}
                height={20}
                sizes="20px"
                quality={70}
                className="h-5 w-5 rounded-full object-cover"
              />
            )}
            {product.brand.name}
          </Link>
          <h1 className="mt-1.5 font-display text-3xl text-ink-900 sm:text-4xl">{product.name}</h1>

          <div className="mt-3 flex items-center gap-2 text-sm">
            <div className="flex">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  className={cn(
                    "h-4 w-4",
                    i < Math.round(Number(product.rating_avg))
                      ? "fill-amber-400 text-amber-400"
                      : "text-ink-200",
                  )}
                />
              ))}
            </div>
            <span className="font-medium">{Number(product.rating_avg).toFixed(1)}</span>
            <span className="text-ink-500">·</span>
            <button onClick={() => setTab("Reviews")} className="text-ink-500 hover:text-brand-700">
              {product.rating_count} reviews
            </button>
          </div>

          {product.short_description && (
            <p className="mt-4 text-ink-600">{product.short_description}</p>
          )}

          <div className="mt-6 flex items-baseline gap-3">
            <span className="font-display text-4xl text-ink-900">
              {formatPrice(selectedVariant?.price)}
            </span>
            {hasDiscount && (
              <span className="text-lg text-ink-400 line-through">
                {formatPrice(selectedVariant!.compare_at_price)}
              </span>
            )}
            {selectedVariant?.in_stock ? (
              <span className="ml-auto rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">
                In stock
              </span>
            ) : (
              <span className="ml-auto rounded-full bg-ink-100 px-3 py-1 text-xs font-medium text-ink-600">
                Out of stock
              </span>
            )}
          </div>

          {product.variants.length > 1 && (
            <div className="mt-6">
              <div className="mb-2 text-sm font-semibold">
                Size: <span className="text-ink-500">{selectedVariant?.name}</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {product.variants.map((v) => (
                  <button
                    key={v.id}
                    onClick={() => setVariantId(v.id)}
                    disabled={!v.is_active}
                    className={cn(
                      "rounded-lg border-2 px-4 py-2.5 text-sm transition",
                      (variantId ?? selectedVariant?.id) === v.id
                        ? "border-brand-500 bg-brand-50 text-brand-700"
                        : "border-ink-200 hover:border-ink-300",
                    )}
                  >
                    <div className="font-medium">{v.name || v.sku}</div>
                    <div className="text-xs text-ink-500">{formatPrice(v.price)}</div>
                  </button>
                ))}
              </div>
            </div>
          )}

          <div className="mt-6 flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center rounded-lg border-2 border-ink-200">
              <button
                className="p-2.5"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Decrease quantity"
              >
                <Minus className="h-4 w-4" />
              </button>
              <span className="w-10 text-center text-sm font-medium">{qty}</span>
              <button className="p-2.5" onClick={() => setQty((q) => q + 1)} aria-label="Increase quantity">
                <Plus className="h-4 w-4" />
              </button>
            </div>
            <button
              className="btn-primary inline-flex flex-1 items-center justify-center gap-2 py-3 text-base"
              disabled={!selectedVariant?.in_stock || addMut.isPending}
              onClick={() => addMut.mutate()}
            >
              <ShoppingBag className="h-4 w-4" />
              {addMut.isPending ? "Adding…" : added ? "Added to cart ✓" : "Add to cart"}
            </button>
            <button
              className="btn-secondary p-3"
              onClick={() => (user ? wishMut.mutate() : (window.location.href = "/login"))}
              aria-label="Add to wishlist"
            >
              <Heart className="h-4 w-4" />
            </button>
          </div>

          <div className="mt-6 grid grid-cols-2 gap-2 rounded-xl bg-ink-50 p-3 text-xs sm:grid-cols-4">
            <TrustMini icon={BadgeCheck} label="Authentic" />
            <TrustMini icon={Truck} label="Fast delivery" />
            <TrustMini icon={RefreshCw} label="Easy returns" />
            <TrustMini icon={Banknote} label="COD available" />
          </div>

          {product.tags.length > 0 && (
            <div className="mt-5 flex flex-wrap gap-1.5">
              {product.tags.map((t) => (
                <Link
                  key={t.id}
                  href={`/products?tags=${t.slug}`}
                  className="rounded-full bg-ink-100 px-3 py-1 text-xs text-ink-700 hover:bg-ink-200"
                >
                  #{t.name}
                </Link>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ---- Tabs ---- */}
      <section className="container-page mt-14">
        <div className="border-b border-ink-100">
          <div className="flex gap-6 overflow-x-auto">
            {TABS.map((t) => (
              <button
                key={t}
                onClick={() => setTab(t)}
                className={cn(
                  "border-b-2 pb-3 text-sm font-medium transition",
                  tab === t
                    ? "border-brand-600 text-brand-700"
                    : "border-transparent text-ink-500 hover:text-ink-800",
                )}
              >
                {t}
                {t === "Reviews" ? ` (${product.rating_count})` : ""}
              </button>
            ))}
          </div>
        </div>

        <div className="py-6">
          {tab === "Description" && (
            <article className="prose prose-sm max-w-none whitespace-pre-line text-ink-700">
              {product.description || "No description provided yet."}
            </article>
          )}
          {tab === "Ingredients" && (
            <div className="text-sm text-ink-600">
              <p>Full ingredient list is printed on the product packaging.</p>
              <ul className="mt-3 list-inside list-disc space-y-1">
                <li>Dermatologist-tested</li>
                <li>Free of parabens, sulfates, and phthalates</li>
                <li>Cruelty-free &amp; vegan formula</li>
              </ul>
            </div>
          )}
          {tab === "How to use" && (
            <ol className="list-inside list-decimal space-y-2 text-sm text-ink-700">
              <li>Apply a small amount to clean, dry skin.</li>
              <li>Gently massage in circular motions until absorbed.</li>
              <li>Use twice daily, morning and night, for best results.</li>
              <li>Follow with a moisturizer and SPF during the day.</li>
            </ol>
          )}
          {tab === "Reviews" && (
            <ReviewsList loading={reviews.isLoading} items={reviews.data?.results ?? []} />
          )}
        </div>
      </section>
    </>
  );
}

function TrustMini({ icon: Icon, label }: { icon: React.ElementType; label: string }) {
  return (
    <div className="flex items-center gap-2">
      <Icon className="h-4 w-4 shrink-0 text-brand-600" />
      <span className="text-ink-700">{label}</span>
    </div>
  );
}

function ReviewsList({
  items,
  loading,
}: {
  items: { id: number; rating: number; title: string; body: string; user_name: string; user_email: string }[];
  loading: boolean;
}) {
  if (loading) return <div className="text-sm text-ink-500">Loading reviews…</div>;
  if (!items.length)
    return <div className="text-sm text-ink-500">No reviews yet. Be the first to review this product.</div>;

  return (
    <ul className="space-y-4">
      {items.map((r) => (
        <li key={r.id} className="card p-4">
          <div className="mb-1.5 flex items-center gap-2">
            <span className="font-medium">{r.user_name || r.user_email}</span>
            <span className="flex text-amber-500">
              {Array.from({ length: r.rating }).map((_, i) => (
                <Star key={i} className="h-3.5 w-3.5 fill-current" />
              ))}
            </span>
          </div>
          {r.title && <div className="text-sm font-semibold">{r.title}</div>}
          <p className="mt-1 text-sm text-ink-600">{r.body}</p>
        </li>
      ))}
    </ul>
  );
}
