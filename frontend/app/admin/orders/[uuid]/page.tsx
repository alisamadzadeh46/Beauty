"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

import { PageHeader } from "@/components/admin/PageHeader";
import { api } from "@/lib/api";
import { formatPrice } from "@/lib/utils";
import type { Order } from "@/types";

const STATUSES = ["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned"];

export default function AdminOrderDetail({ params }: { params: { uuid: string } }) {
  const { uuid } = params;
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["admin", "order", uuid],
    queryFn: () => api.get<Order>(`/orders/admin/${uuid}/`),
  });
  const [note, setNote] = useState("");

  const change = useMutation({
    mutationFn: (status: string) =>
      api.post(`/orders/admin/${uuid}/set-status/`, { status, note }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "order", uuid] }),
  });

  if (!data) return <div>Loading…</div>;

  return (
    <>
      <PageHeader title={`Order ${data.number}`} description={data.recipient} />

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="card overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-ink-50 text-left text-ink-500">
              <tr><th className="px-4 py-2">Product</th><th>Qty</th><th className="text-right">Total</th></tr>
            </thead>
            <tbody>
              {data.items.map((i) => (
                <tr key={i.id} className="border-t border-ink-50">
                  <td className="px-4 py-3">
                    <div className="font-medium">{i.product_name}</div>
                    <div className="text-xs text-ink-500">{i.variant_name || i.sku}</div>
                  </td>
                  <td>{i.quantity}</td>
                  <td className="px-4 py-3 text-right">{formatPrice(i.line_total)}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-ink-50 text-sm">
              <tr><td className="px-4 py-2">Subtotal</td><td /><td className="px-4 py-2 text-right">{formatPrice(data.subtotal)}</td></tr>
              <tr><td className="px-4 py-2">Shipping</td><td /><td className="px-4 py-2 text-right">{formatPrice(data.shipping_cost)}</td></tr>
              <tr><td className="px-4 py-2 font-semibold">Total</td><td /><td className="px-4 py-2 text-right font-semibold">{formatPrice(data.total)}</td></tr>
            </tfoot>
          </table>
        </div>

        <aside className="space-y-4">
          <div className="card p-5">
            <h3 className="mb-3 font-semibold">Status</h3>
            <div className="mb-3 inline-block rounded-full bg-ink-100 px-3 py-1 text-xs capitalize">{data.status}</div>
            <textarea
              className="input mb-2"
              placeholder="Internal note (optional)"
              rows={2}
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
            <div className="flex flex-wrap gap-2">
              {STATUSES.filter((s) => s !== data.status).map((s) => (
                <button
                  key={s}
                  onClick={() => change.mutate(s)}
                  className="rounded-full border border-ink-200 px-3 py-1 text-xs capitalize hover:bg-ink-50"
                  disabled={change.isPending}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>

          <div className="card p-5 text-sm">
            <h3 className="mb-2 font-semibold">Ship to</h3>
            <p className="text-ink-600">
              {data.recipient} · {data.phone}<br />
              {data.address_line1}{data.address_line2 ? `, ${data.address_line2}` : ""}<br />
              {data.city}, {data.province} {data.postal_code}
            </p>
          </div>

          <div className="card p-5">
            <h3 className="mb-2 font-semibold">History</h3>
            <ul className="space-y-1 text-xs">
              {data.history.map((h) => (
                <li key={h.id} className="flex justify-between">
                  <span className="capitalize">{h.status}</span>
                  <span className="text-ink-500">{new Date(h.created_at).toLocaleString()}</span>
                </li>
              ))}
            </ul>
          </div>
        </aside>
      </div>
    </>
  );
}
