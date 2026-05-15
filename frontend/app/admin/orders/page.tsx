"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import { useState } from "react";

import { DataTable } from "@/components/admin/DataTable";
import { PageHeader } from "@/components/admin/PageHeader";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import type { Order, Paginated } from "@/types";

const STATUSES = ["", "pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned"];

export default function AdminOrdersPage() {
  const [status, setStatus] = useState("");
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "orders", status],
    queryFn: () => api.get<Paginated<Order>>("/orders/admin/",
      { params: { status: status || undefined, page_size: 50 } }),
  });

  return (
    <>
      <PageHeader title="Orders" description="Track and update order statuses." />
      <div className="mb-4 flex gap-2">
        {STATUSES.map((s) => (
          <button
            key={s || "all"}
            onClick={() => setStatus(s)}
            className={`rounded-full border px-3 py-1 text-xs capitalize ${
              status === s ? "border-brand-500 bg-brand-50 text-brand-700" : "border-ink-200 hover:bg-ink-50"
            }`}
          >
            {s || "all"}
          </button>
        ))}
      </div>
      <DataTable
        loading={isLoading}
        rows={data?.results ?? []}
        columns={[
          { key: "number", header: "Order",
            render: (o) => (
              <Link href={`/admin/orders/${o.uuid}`} className="font-medium hover:text-brand-700">
                {o.number}
              </Link>
            ),
          },
          { key: "recipient", header: "Customer", render: (o) => o.recipient },
          { key: "status", header: "Status",
            render: (o) => <span className="capitalize">{o.status}</span> },
          { key: "items", header: "Items", className: "text-right",
            render: (o) => o.items.length },
          { key: "total", header: "Total", className: "text-right",
            render: (o) => formatPrice(o.total) },
          { key: "created_at", header: "Date",
            render: (o) => new Date(o.created_at).toLocaleDateString() },
        ]}
      />
    </>
  );
}
