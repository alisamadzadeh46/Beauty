"use client";

import { ChevronLeft, ChevronRight, Percent, Truck } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

import { imgSrc } from "@/lib/image";
import type { Banner } from "@/types";

export function HeroSlider({ banners }: { banners: Banner[] }) {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    if (banners.length < 2) return;
    const t = setInterval(() => setIndex((i) => (i + 1) % banners.length), 6000);
    return () => clearInterval(t);
  }, [banners.length]);

  if (banners.length === 0) return null;

  return (
    <section className="container-page mt-4 grid gap-3 lg:grid-cols-[280px_1fr]">
      {/* Side promo column */}
      <div className="hidden gap-3 lg:flex lg:flex-col">
        <div className="card relative flex flex-1 flex-col justify-between overflow-hidden bg-gradient-to-br from-brand-50 via-brand-100 to-brand-50 p-5">
          <div>
            <div className="pill-rose mb-3 self-start">
              <Percent className="h-3 w-3" /> First order
            </div>
            <div className="font-display text-3xl font-semibold text-brand-800">
              25% OFF
            </div>
            <p className="mt-1 text-xs text-brand-700">
              Your first beauty discovery.
            </p>
          </div>
          <div className="mt-3 rounded-lg border border-dashed border-brand-300 bg-white/70 p-2 text-center">
            <div className="text-[10px] uppercase tracking-wider text-brand-700">code</div>
            <div className="font-mono text-base font-bold tracking-wider text-brand-800">FIRST25</div>
          </div>
        </div>

        <div className="card flex flex-1 flex-col justify-between overflow-hidden bg-gradient-to-br from-emerald-50 via-emerald-50 to-white p-5">
          <div>
            <div className="pill-emerald mb-3">
              <Truck className="h-3 w-3" /> Free delivery
            </div>
            <div className="font-display text-xl font-semibold text-emerald-700">
              Same-day in major cities
            </div>
            <p className="mt-1 text-xs text-emerald-700">
              On orders over $50, every day.
            </p>
          </div>
          <Link href="/pages/shipping" className="mt-3 text-xs font-medium text-emerald-700 hover:underline">
            See delivery zones →
          </Link>
        </div>
      </div>

      {/* Main hero */}
      <div className="relative overflow-hidden rounded-2xl">
        <div
          className="flex h-72 transition-transform duration-700 ease-out sm:h-[420px]"
          style={{ transform: `translateX(-${index * 100}%)` }}
        >
          {banners.map((b, i) => (
            <Link
              key={b.id}
              href={b.cta_url || "/products"}
              className="relative block h-full w-full shrink-0"
            >
              <Image
                src={imgSrc(b.image)}
                alt={b.title}
                fill
                // First banner is the homepage LCP element — preloaded in
                // `app/(public)/page.tsx` AND given `priority` here so Next
                // emits the right hints. Subsequent slides lazy-load.
                priority={i === 0}
                loading={i === 0 ? undefined : "lazy"}
                sizes="(max-width: 1024px) 100vw, 960px"
                quality={i === 0 ? 75 : 65}
                className="object-cover"
              />
              <div className="absolute inset-0 flex flex-col justify-center bg-gradient-to-r from-black/55 via-black/20 to-transparent p-6 sm:p-12">
                <div className="max-w-md">
                  {b.subtitle && (
                    <span className="pill bg-white/95 text-brand-700 backdrop-blur">
                      {b.subtitle}
                    </span>
                  )}
                  <h2 className="mt-3 font-display text-3xl font-semibold text-white drop-shadow sm:text-5xl">
                    {b.title}
                  </h2>
                  {b.cta_label && (
                    <span className="mt-5 inline-flex items-center rounded-full bg-white px-5 py-2.5 text-sm font-semibold text-ink-900 shadow-pop transition hover:bg-brand-50">
                      {b.cta_label} →
                    </span>
                  )}
                </div>
              </div>
            </Link>
          ))}
        </div>

        {banners.length > 1 && (
          <>
            <button
              onClick={() => setIndex((i) => (i - 1 + banners.length) % banners.length)}
              className="absolute left-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow-pop backdrop-blur transition hover:bg-white"
              aria-label="Previous"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
            <button
              onClick={() => setIndex((i) => (i + 1) % banners.length)}
              className="absolute right-3 top-1/2 grid h-10 w-10 -translate-y-1/2 place-items-center rounded-full bg-white/90 shadow-pop backdrop-blur transition hover:bg-white"
              aria-label="Next"
            >
              <ChevronRight className="h-5 w-5" />
            </button>
            <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5">
              {banners.map((_, i) => (
                <button
                  key={i}
                  onClick={() => setIndex(i)}
                  className={`h-1.5 rounded-full transition-all ${
                    i === index ? "w-8 bg-white" : "w-2 bg-white/60"
                  }`}
                  aria-label={`Slide ${i + 1}`}
                />
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
