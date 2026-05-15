"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

import { fetchCategoryTree } from "@/lib/queries";
import type { Category } from "@/types";

export default function CategoriesPage() {
  const { data } = useQuery({ queryKey: ["category-tree"], queryFn: fetchCategoryTree });

  return (
    <div className="container-page py-8">
      <h1 className="mb-6 font-display text-3xl">Categories</h1>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {data?.map((root) => <CategoryColumn key={root.id} category={root} />)}
      </div>
    </div>
  );
}

function CategoryColumn({ category }: { category: Category }) {
  return (
    <div className="card p-5">
      <Link
        href={`/products?category=${category.slug}`}
        className="mb-3 block font-display text-xl text-ink-900 hover:text-brand-700"
      >
        {category.name}
      </Link>
      {category.children && category.children.length > 0 && (
        <ul className="space-y-1 text-sm text-ink-600">
          {category.children.map((c) => (
            <li key={c.id}>
              <Link href={`/products?category=${c.slug}`} className="hover:text-brand-700">
                {c.name}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
