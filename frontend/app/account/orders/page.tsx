"use client";

import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

import { fetchOrders } from "@/lib/queries";
import { formatPrice } from "@/lib/utils";

const STATUS_COLORS: Record<string, string> = {
  pending:    "bg-amber-100 text-amber-700",
  confirmed:  "bg-blue-100 text-blue-700",
  processing: "bg-blue-100 text-blue-700",
  shipped:    "bg-indigo-100 text-indigo-700",
  delivered:  "bg-emerald-100 text-emerald-700",
  cancelled:  "bg-ink-200 text-ink-700",
  returned:   "bg-ink-200 text-ink-700",
};

export default function OrdersPage() {
  const { data } = useQuery({ queryKey: ["orders"], queryFn: fetchOrders });

  if (!data) return <div className="card p-6">Loading…</div>;
  if (!data.results.length) {
    return <div className="card p-6 text-ink-500">You have no orders yet.</div>;
  }

  return (
    <div className="space-y-3">
      {data.results.map((o) => (
        <Link
          key={o.uuid}
          href={`/account/orders/${o.uuid}`}
          className="card flex items-center justify-between p-4 hover:border-brand-200"
        >
          <div>
            <div className="font-medium">{o.number}</div>
            <div className="text-xs text-ink-500">{new Date(o.created_at).toLocaleString()}</div>
          </div>
          <span className={`rounded-full px-2.5 py-0.5 text-xs ${STATUS_COLORS[o.status] ?? ""}`}>
            {o.status}
          </span>
          <div className="text-right">
            <div className="text-sm text-ink-500">{o.items.length} items</div>
            <div className="font-semibold">{formatPrice(o.total)}</div>
          </div>
        </Link>
      ))}
    </div>
  );
}
