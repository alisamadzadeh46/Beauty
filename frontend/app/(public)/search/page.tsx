"use client";

import { useQuery } from "@tanstack/react-query";
import { useRouter, useSearchParams } from "next/navigation";

import { ProductCard } from "@/components/ProductCard";
import { searchProducts } from "@/lib/queries";

export default function SearchPage() {
  const params = useSearchParams();
  const router = useRouter();
  const q = params.get("q") ?? "";
  const brand = params.get("brand") ?? undefined;
  const category = params.get("category") ?? undefined;

  const { data, isLoading } = useQuery({
    queryKey: ["search", q, brand, category],
    queryFn: () => searchProducts({ q, brand, category }),
    enabled: q.length > 0,
  });

  const setParam = (key: string, value?: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set(key, value); else next.delete(key);
    router.push(`/search?${next.toString()}`);
  };

  return (
    <div className="container-page py-8">
      <h1 className="mb-4 font-display text-3xl">Search</h1>
      {!q ? (
        <p className="text-ink-500">Type a query in the search bar above.</p>
      ) : isLoading ? (
        <p>Searching…</p>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[240px_1fr]">
          <aside>
            <FacetGroup
              title="Brands"
              items={data?.facets.brands ?? []}
              active={brand}
              onSelect={(k) => setParam("brand", brand === k ? undefined : k)}
            />
            <FacetGroup
              title="Categories"
              items={data?.facets.categories ?? []}
              active={category}
              onSelect={(k) => setParam("category", category === k ? undefined : k)}
            />
          </aside>
          <div>
            <div className="mb-3 text-sm text-ink-500">{data?.count ?? 0} results for “{q}”</div>
            <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-3 xl:grid-cols-4">
              {data?.results.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FacetGroup({
  title, items, active, onSelect,
}: {
  title: string;
  items: { key: string; doc_count: number }[];
  active?: string;
  onSelect: (k: string) => void;
}) {
  if (!items.length) return null;
  return (
    <div className="mb-6">
      <h3 className="mb-2 text-sm font-semibold">{title}</h3>
      <ul className="space-y-1 text-sm">
        {items.map((i) => (
          <li key={i.key}>
            <button
              onClick={() => onSelect(i.key)}
              className={`flex w-full justify-between rounded px-2 py-1 hover:bg-ink-50 ${
                active === i.key ? "bg-brand-50 text-brand-700" : ""
              }`}
            >
              <span>{i.key}</span>
              <span className="text-ink-400">{i.doc_count}</span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
