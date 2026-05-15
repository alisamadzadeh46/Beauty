"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Trash2 } from "lucide-react";

import { ProductCard } from "@/components/ProductCard";
import { api } from "@/lib/api";
import type { Paginated, ProductListItem } from "@/types";

type WishlistEntry = { id: number; product: ProductListItem };

export default function WishlistPage() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["wishlist"],
    queryFn: () => api.get<Paginated<WishlistEntry>>("/wishlist/"),
  });

  const remove = useMutation({
    mutationFn: (id: number) => api.delete(`/wishlist/${id}/`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["wishlist"] }),
  });

  if (!data) return <div className="card p-6">Loading…</div>;
  if (!data.results.length) {
    return <div className="card p-6 text-ink-500">Your wishlist is empty.</div>;
  }

  return (
    <div className="grid grid-cols-2 gap-4 sm:grid-cols-3">
      {data.results.map((entry) => (
        <div key={entry.id} className="relative">
          <ProductCard product={entry.product} />
          <button
            onClick={() => remove.mutate(entry.id)}
            className="absolute right-2 top-2 rounded-full bg-white p-1.5 shadow"
            aria-label="Remove from wishlist"
          >
            <Trash2 className="h-4 w-4 text-ink-600" />
          </button>
        </div>
      ))}
    </div>
  );
}
