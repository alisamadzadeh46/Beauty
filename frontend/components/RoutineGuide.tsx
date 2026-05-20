"use client";

import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";

import { imgSrc } from "@/lib/image";
import { fetchFeatured } from "@/lib/queries";

const STEPS = [
  { n: 1, title: "Cleanse",    blurb: "Foaming gel or oil cleanser", href: "/products?category=cleansers" },
  { n: 2, title: "Tone",       blurb: "Hydrating, alcohol-free toner", href: "/products?category=toners" },
  { n: 3, title: "Treat",      blurb: "Serums for your skin goal",  href: "/products?category=serums" },
  { n: 4, title: "Eye care",   blurb: "Gentle cream around the eyes", href: "/products?category=serums" },
  { n: 5, title: "Moisturise", blurb: "Lock in hydration",            href: "/products?category=moisturizers" },
  { n: 6, title: "Protect",    blurb: "Daily SPF — non-negotiable",   href: "/products?category=sunscreen" },
];

export function RoutineGuide() {
  // Use real product images for visual interest
  const products = useQuery({ queryKey: ["featured"], queryFn: fetchFeatured });
  const pool = products.data ?? [];

  return (
    <section className="container-page mt-12">
      <div className="rounded-3xl bg-gradient-to-br from-brand-50 via-white to-accent-50 p-6 sm:p-10">
        <div className="mb-7 text-center">
          <span className="pill-rose">
            ✨ Your daily ritual
          </span>
          <h2 className="mt-3 font-display text-3xl font-semibold text-ink-900 sm:text-4xl">
            The 6-step skincare routine
          </h2>
          <p className="mx-auto mt-2 max-w-xl text-sm text-ink-600">
            A simple, effective routine — morning and night. Click each step to shop curated picks.
          </p>
        </div>
        <ol className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-6">
          {STEPS.map((s, i) => {
            const product = pool[i];
            return (
              <Link
                key={s.n}
                href={s.href}
                className="card group flex flex-col items-center p-3 text-center transition card-hover"
              >
                <div className="relative h-24 w-24 overflow-hidden rounded-full bg-gradient-to-b from-brand-50 to-white ring-1 ring-brand-100">
                  {product?.primary_image && (
                    <Image
                      src={imgSrc(product.primary_image)}
                      alt=""
                      width={96}
                      height={96}
                      sizes="96px"
                      quality={70}
                      className="h-full w-full object-cover"
                    />
                  )}
                  <span className="absolute -right-1 -top-1 grid h-7 w-7 place-items-center rounded-full bg-brand-600 font-display text-xs font-bold text-white shadow-soft">
                    {s.n}
                  </span>
                </div>
                <div className="mt-3 text-sm font-semibold text-ink-900">{s.title}</div>
                <div className="mt-0.5 line-clamp-2 text-[11px] text-ink-500">{s.blurb}</div>
              </Link>
            );
          })}
        </ol>
      </div>
    </section>
  );
}
