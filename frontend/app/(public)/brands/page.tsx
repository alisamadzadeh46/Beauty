"use client";

import { useQuery } from "@tanstack/react-query";
import Image from "next/image";
import Link from "next/link";

import { imgSrc } from "@/lib/image";
import { fetchBrands } from "@/lib/queries";

export default function BrandsPage() {
  const { data } = useQuery({ queryKey: ["brands"], queryFn: fetchBrands });

  return (
    <div className="container-page py-8">
      <h1 className="mb-6 font-display text-3xl">Brands</h1>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {data?.results.map((b) => (
          <Link
            key={b.id}
            href={`/products?brand=${b.slug}`}
            className="card flex flex-col items-center p-6 transition hover:border-brand-200"
          >
            {b.logo ? (
              <Image
                src={imgSrc(b.logo)}
                alt={`${b.name} logo`}
                width={64}
                height={64}
                sizes="64px"
                quality={70}
                className="mb-3 h-16 w-16 object-contain"
              />
            ) : (
              <div className="mb-3 h-16 w-16 rounded-full bg-ink-100" />
            )}
            <div className="text-sm font-medium">{b.name}</div>
            <div className="text-xs text-ink-500">{b.country}</div>
          </Link>
        ))}
      </div>
    </div>
  );
}
