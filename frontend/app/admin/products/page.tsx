"use client";

import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import Link from "next/link";
import { useState } from "react";

import { DataTable } from "@/components/admin/DataTable";
import { PageHeader } from "@/components/admin/PageHeader";
import { fetchProducts } from "@/lib/queries";
import { formatPrice } from "@/lib/utils";

export default function AdminProductsPage() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "products", search],
    queryFn: () => fetchProducts({ search, page_size: 50 }),
  });

  return (
    <>
      <PageHeader
        title="Products"
        description="Manage your catalog."
        actions={
          <Link href="/admin/products/new" className="btn-primary">
            <Plus className="mr-1 h-4 w-4" /> New product
          </Link>
        }
      />
      <input
        placeholder="Search…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="input mb-4 max-w-sm"
      />
      <DataTable
        loading={isLoading}
        rows={data?.results ?? []}
        columns={[
          {
            key: "name",
            header: "Product",
            render: (p) => (
              <Link href={`/admin/products/${p.slug}`} className="font-medium hover:text-brand-700">
                {p.name}
              </Link>
            ),
          },
          { key: "brand", header: "Brand", render: (p) => p.brand },
          { key: "category", header: "Category", render: (p) => p.category.name },
          { key: "price", header: "Price", className: "text-right",
            render: (p) => formatPrice(p.price) },
          { key: "stock", header: "In stock", className: "text-right",
            render: (p) => (p.in_stock ? "Yes" : <span className="text-brand-600">No</span>) },
        ]}
      />
    </>
  );
}
