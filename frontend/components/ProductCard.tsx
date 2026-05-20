import { Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { imgSrc } from "@/lib/image";
import { formatPrice } from "@/lib/utils";
import type { ProductListItem } from "@/types";

/**
 * Server-rendered product card. We deliberately keep this pure — no
 * `"use client"`, no buttons that need handlers — so the home page can render
 * 30+ instances without sending any JS for them. The wishlist / add-to-cart
 * actions live on the product detail page (which is already client-side).
 */
export function ProductCard({ product }: { product: ProductListItem }) {
  const onSale =
    product.compare_at_price &&
    Number(product.compare_at_price) > Number(product.price);

  return (
    <Link href={`/products/${product.slug}`} className="group block">
      <div className="card overflow-hidden card-hover">
        <div className="relative aspect-square overflow-hidden bg-ink-50">
          {product.primary_image ? (
            <Image
              src={imgSrc(product.primary_image)}
              alt={product.name}
              fill
              sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 220px"
              quality={65}
              className="object-cover transition duration-500 group-hover:scale-105"
              loading="lazy"
            />
          ) : (
            <div className="flex h-full items-center justify-center text-ink-500">No image</div>
          )}

          {onSale && (
            <div className="absolute left-0 top-3 z-10">
              <div className="relative bg-brand-600 px-2.5 py-1 pr-3 text-xs font-bold text-white shadow-soft">
                −{product.discount_percent}%
                <span
                  className="absolute right-0 top-0 h-full w-2"
                  style={{ clipPath: "polygon(0 0, 100% 50%, 0 100%)", background: "white" }}
                />
              </div>
            </div>
          )}

          {!onSale && product.is_featured && (
            <span className="pill-amber absolute left-2 top-2 z-10 shadow-soft">
              ★ Featured
            </span>
          )}

          {product.in_stock && product.rating_count > 0 && product.rating_count < 30 && (
            <span className="pill absolute bottom-2 left-2 z-10 bg-white/95 text-ink-800 shadow-soft">
              Almost gone
            </span>
          )}

          {!product.in_stock && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/70 backdrop-blur-sm">
              <span className="rounded-full bg-ink-900 px-3 py-1 text-xs font-medium text-white">
                Out of stock
              </span>
            </div>
          )}
        </div>

        <div className="space-y-1.5 p-3">
          <div className="text-[10px] font-semibold uppercase tracking-wider text-brand-700">
            {product.brand}
          </div>
          <div className="line-clamp-2 min-h-[2.5rem] text-sm font-medium text-ink-900">
            {product.name}
          </div>

          {product.rating_count > 0 && (
            <div className="flex items-center gap-1 text-xs">
              <Star className="h-3 w-3 fill-accent-500 text-accent-500" aria-hidden />
              <span className="font-medium text-ink-800">{Number(product.rating_avg).toFixed(1)}</span>
              <span className="text-ink-600">({product.rating_count})</span>
            </div>
          )}

          <div className="flex items-baseline gap-2 pt-1.5">
            <span className="text-base font-bold text-ink-900">
              {formatPrice(product.price)}
            </span>
            {onSale && (
              <span className="text-[11px] text-ink-500 line-through">
                {formatPrice(product.compare_at_price)}
              </span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
