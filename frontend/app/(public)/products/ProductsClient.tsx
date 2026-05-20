"use client";

import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";

import { ProductCard } from "@/components/ProductCard";
import { fetchProducts } from "@/lib/queries";
import type { Paginated, ProductListItem } from "@/types";

type Props = {
  /** Server-rendered initial page so the HTML is crawlable. */
  initial: Paginated<ProductListItem>;
};

export function ProductsClient({ initial }: Props) {
  const params = useSearchParams();
  const qs: Record<string, string> = {};
  params.forEach((v, k) => {
    qs[k] = v;
  });

  // When the user changes filters, fall back to client-side fetching.
  const { data, isLoading } = useQuery({
    queryKey: ["products", qs],
    queryFn: () => fetchProducts(qs),
    initialData: Object.keys(qs).length === 0 ? initial : undefined,
  });

  const results = data?.results ?? [];
  const count = data?.count ?? 0;

  return (
    <>
      {isLoading ? (
        <div className="text-ink-500">Loading…</div>
      ) : results.length === 0 ? (
        <div className="text-ink-500">No products found.</div>
      ) : (
        <>
          <div className="mb-4 text-sm text-ink-500">{count} products</div>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {results.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </>
      )}
    </>
  );
}
