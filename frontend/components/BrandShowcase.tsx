import Image from "next/image";
import Link from "next/link";

import { imgSrc } from "@/lib/image";
import type { Brand } from "@/types";

export function BrandShowcase({ brands }: { brands: Brand[] }) {
  const featured = brands.filter((b) => b.is_featured).slice(0, 12);
  if (featured.length === 0) return null;

  return (
    <section className="container-page mt-12">
      <div className="mb-5 flex items-end justify-between">
        <div>
          <h2 className="section-title">Brands we love</h2>
          <p className="mt-1 text-sm text-ink-500">Curated, certified, and dermatologist-recommended.</p>
        </div>
        <Link href="/brands" className="text-sm font-medium text-brand-700 hover:underline">
          All brands →
        </Link>
      </div>
      <div className="grid grid-cols-3 gap-2 sm:grid-cols-4 lg:grid-cols-6">
        {featured.map((b) => (
          <Link
            key={b.id}
            href={`/products?brand=${b.slug}`}
            className="card group flex aspect-[3/2] items-center justify-center p-4 transition card-hover"
          >
            {b.logo ? (
              <Image
                src={imgSrc(b.logo)}
                alt={`${b.name} logo`}
                width={64}
                height={64}
                sizes="64px"
                quality={70}
                className="h-16 w-16 object-contain transition group-hover:scale-105"
              />
            ) : (
              <span className="font-display text-sm">{b.name}</span>
            )}
          </Link>
        ))}
      </div>
    </section>
  );
}
