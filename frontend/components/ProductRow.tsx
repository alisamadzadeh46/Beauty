"use client";

import { ChevronLeft, ChevronRight, Clock } from "lucide-react";
import Link from "next/link";
import { useRef } from "react";

import type { ProductListItem } from "@/types";
import { ProductCard } from "./ProductCard";

type Props = {
  title: string;
  subtitle?: string;
  href: string;
  products: ProductListItem[];
  variant?: "default" | "flash";
};

export function ProductRow({ title, subtitle, href, products, variant = "default" }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  if (!products.length) return null;

  const scroll = (dir: 1 | -1) =>
    ref.current?.scrollBy({ left: dir * 480, behavior: "smooth" });

  return (
    <section
      className={
        "container-page mt-10 " +
        (variant === "flash"
          ? "rounded-2xl bg-gradient-to-r from-brand-50 via-white to-brand-50 px-3 py-6 sm:px-6"
          : "")
      }
    >
      <div className="mb-4 flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            {variant === "flash" && (
              <span className="pill-rose">
                <Clock className="h-3 w-3" /> Flash deal
              </span>
            )}
            <h2 className="section-title">{title}</h2>
          </div>
          {subtitle && <p className="mt-0.5 text-sm text-ink-500">{subtitle}</p>}
        </div>
        <div className="flex shrink-0 items-center gap-1.5">
          <button
            onClick={() => scroll(-1)}
            className="hidden h-9 w-9 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-700 hover:bg-ink-50 md:inline-flex"
            aria-label="Scroll left"
          >
            <ChevronLeft className="h-4 w-4" />
          </button>
          <button
            onClick={() => scroll(1)}
            className="hidden h-9 w-9 items-center justify-center rounded-full border border-ink-200 bg-white text-ink-700 hover:bg-ink-50 md:inline-flex"
            aria-label="Scroll right"
          >
            <ChevronRight className="h-4 w-4" />
          </button>
          <Link href={href} className="ml-1 text-sm font-medium text-brand-700 hover:underline">
            See all →
          </Link>
        </div>
      </div>
      <div
        ref={ref}
        className="scroll-row -mx-2 flex snap-x snap-mandatory gap-3 overflow-x-auto px-2 pb-2"
      >
        {products.map((p) => (
          <div key={p.id} className="w-44 shrink-0 snap-start sm:w-52 lg:w-56">
            <ProductCard product={p} />
          </div>
        ))}
      </div>
    </section>
  );
}
