"use client";

import { Heart, Star } from "lucide-react";
import Link from "next/link";

import type { ProductListItem } from "@/types";
import { formatPrice } from "@/lib/utils";

export function ProductCard({ product }: { product: ProductListItem }) {
  const onSale =
    product.compare_at_price &&
    Number(product.compare_at_price) > Number(product.price);

  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <div className="card overflow-hidden card-hover">
        <div className="relative aspect-square overflow-hidden bg-ink-50">
          {product.primary_image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.primary_image}
              alt={product.name}
              loading="lazy"
              className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-ink-300">No image</div>
          )}

          {/* Quick-add wishlist */}
          <button
            onClick={(e) => { e.preventDefault(); }}
            className="absolute right-2 top-2 grid h-8 w-8 place-items-center rounded-full bg-white/95 text-ink-600 opacity-0 shadow-soft transition group-hover:opacity-100 hover:text-brand-600"
            aria-label="Add to wishlist"
          >
            <Heart className="h-4 w-4" />
          </button>

          {/* Discount tag - top-left, hanging style */}
          {onSale && (
            <div className="absolute left-0 top-3">
              <div className="relative bg-brand-600 px-2.5 py-1 pr-3 text-xs font-bold text-white shadow-soft">
                −{product.discount_percent}%
                <span className="absolute right-0 top-0 h-full w-2"
                      style={{ clipPath: "polygon(0 0, 100% 50%, 0 100%)", background: "white" }} />
              </div>
            </div>
          )}

          {/* Featured badge - top-left, when not on sale */}
          {!onSale && product.is_featured && (
            <span className="pill-amber absolute left-2 top-2 shadow-soft">
              ★ Featured
            </span>
          )}

          {/* Low stock badge */}
          {product.in_stock && product.rating_count > 0 && product.rating_count < 30 && (
            <span className="pill bg-white/95 text-ink-700 absolute bottom-2 left-2 shadow-soft">
              Almost gone
            </span>
          )}

          {!product.in_stock && (
            <div className="absolute inset-0 flex items-center justify-center bg-white/70 backdrop-blur-sm">
              <span className="rounded-full bg-ink-900 px-3 py-1 text-xs font-medium text-white">
                Out of stock
              </span>
            </div>
          )}
        </div>

        <div className="space-y-1.5 p-3">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-brand-600">
            {product.brand}
          </div>
          <div className="line-clamp-2 min-h-[2.5rem] text-sm font-medium text-ink-900">
            {product.name}
          </div>

          {product.rating_count > 0 && (
            <div className="flex items-center gap-1 text-xs">
              <Star className="h-3 w-3 fill-accent-400 text-accent-400" />
              <span className="font-medium text-ink-800">{Number(product.rating_avg).toFixed(1)}</span>
              <span className="text-ink-400">({product.rating_count})</span>
            </div>
          )}

          <div className="flex items-baseline justify-between pt-1.5">
            <div className="flex flex-col">
              {onSale && (
                <span className="text-[11px] text-ink-400 line-through">
                  {formatPrice(product.compare_at_price)}
                </span>
              )}
              <span className="text-base font-bold text-ink-900">
                {formatPrice(product.price)}
              </span>
            </div>
            <button
              onClick={(e) => { e.preventDefault(); }}
              className="rounded-full bg-brand-600 px-2.5 py-1 text-[11px] font-semibold text-white opacity-0 transition group-hover:opacity-100 hover:bg-brand-700"
            >
              + Add
            </button>
          </div>
        </div>
      </div>
    </Link>
  );
}
