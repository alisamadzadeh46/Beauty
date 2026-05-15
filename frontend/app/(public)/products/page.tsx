"use client";

import { useQuery } from "@tanstack/react-query";
import { useSearchParams } from "next/navigation";

import { ProductCard } from "@/components/ProductCard";
import { fetchProducts } from "@/lib/queries";

export default function ProductsPage() {
  const params = useSearchParams();
  const qs: Record<string, string> = {};
  params.forEach((v, k) => { qs[k] = v; });

  const { data, isLoading } = useQuery({
    queryKey: ["products", qs],
    queryFn: () => fetchProducts(qs),
  });

  return (
    <div className="container-page py-8">
      <h1 className="mb-6 font-display text-3xl">Shop</h1>
      {isLoading ? (
        <div className="text-ink-500">Loading…</div>
      ) : data?.results.length ? (
        <>
          <div className="mb-4 text-sm text-ink-500">{data.count} products</div>
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
            {data.results.map((p) => <ProductCard key={p.id} product={p} />)}
          </div>
        </>
      ) : (
        <div className="text-ink-500">No products found.</div>
      )}
    </div>
  );
}
