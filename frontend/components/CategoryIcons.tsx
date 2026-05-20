import Image from "next/image";
import Link from "next/link";

import { imgSrc } from "@/lib/image";
import type { Category } from "@/types";

export function CategoryIcons({ categories }: { categories: Category[] }) {
  if (categories.length === 0) return null;

  return (
    <section className="container-page mt-10">
      <div className="mb-4 flex items-end justify-between">
        <h2 className="section-title">Shop by category</h2>
        <Link href="/categories" className="text-sm font-medium text-brand-700 hover:underline">
          View all →
        </Link>
      </div>
      <div className="card grid grid-cols-4 gap-2 p-4 sm:grid-cols-6 lg:grid-cols-8">
        {categories.map((c) => (
          <Link
            key={c.id}
            href={`/products?category=${c.slug}`}
            className="group flex flex-col items-center gap-2 rounded-xl p-2 transition hover:bg-brand-50"
          >
            <span className="relative grid h-[88px] w-[88px] place-items-center overflow-hidden rounded-full bg-gradient-to-b from-brand-50 to-white p-1 ring-1 ring-brand-100 transition group-hover:scale-105 group-hover:ring-brand-300">
              {c.icon ? (
                <Image
                  src={imgSrc(c.icon)}
                  alt=""
                  width={88}
                  height={88}
                  sizes="88px"
                  quality={70}
                  className="h-full w-full rounded-full object-cover"
                />
              ) : (
                <span className="text-3xl">✨</span>
              )}
            </span>
            <span className="line-clamp-1 text-center text-xs font-medium text-ink-800 group-hover:text-brand-700">
              {c.name}
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}
