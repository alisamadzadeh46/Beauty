"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { cancelOrder, fetchOrder } from "@/lib/queries";
import { formatPrice } from "@/lib/utils";

const CANCELLABLE = new Set(["pending", "confirmed", "processing"]);

export default function OrderDetailPage({ params }: { params: { uuid: string } }) {
  const { uuid } = params;
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["order", uuid], queryFn: () => fetchOrder(uuid) });

  const cancel = useMutation({
    mutationFn: () => cancelOrder(uuid),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["order", uuid] }),
  });

  if (!data) return <div className="card p-6">Loading…</div>;

  return (
    <div className="space-y-6">
      <div className="card p-6">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <div>
            <h2 className="font-semibold">Order {data.number}</h2>
            <div className="text-sm text-ink-500">Placed {new Date(data.created_at).toLocaleString()}</div>
          </div>
          <span className="rounded-full bg-ink-100 px-3 py-1 text-xs">{data.status}</span>
        </div>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <h3 className="mb-1 text-sm font-semibold">Shipping address</h3>
            <p className="text-sm text-ink-600">
              {data.recipient}<br />
              {data.address_line1}{data.address_line2 ? `, ${data.address_line2}` : ""}<br />
              {data.city}, {data.province} {data.postal_code}<br />
              {data.phone}
            </p>
          </div>
          <div>
            <h3 className="mb-1 text-sm font-semibold">Payment</h3>
            <p className="text-sm text-ink-600">Cash on delivery</p>
            <div className="mt-3 space-y-0.5 text-sm">
              <div className="flex justify-between"><span>Subtotal</span><span>{formatPrice(data.subtotal)}</span></div>
              <div className="flex justify-between"><span>Shipping</span><span>{formatPrice(data.shipping_cost)}</span></div>
              <div className="flex justify-between font-semibold"><span>Total</span><span>{formatPrice(data.total)}</span></div>
            </div>
          </div>
        </div>

        {CANCELLABLE.has(data.status) && (
          <button className="btn-secondary mt-6" disabled={cancel.isPending} onClick={() => cancel.mutate()}>
            {cancel.isPending ? "Cancelling…" : "Cancel order"}
          </button>
        )}
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-ink-50 text-left text-ink-600">
            <tr>
              <th className="px-4 py-2 font-medium">Product</th>
              <th className="px-4 py-2 font-medium">Qty</th>
              <th className="px-4 py-2 font-medium text-right">Total</th>
            </tr>
          </thead>
          <tbody>
            {data.items.map((i) => (
              <tr key={i.id} className="border-t border-ink-50">
                <td className="px-4 py-3">
                  <div className="font-medium">{i.product_name}</div>
                  <div className="text-xs text-ink-500">{i.variant_name || i.sku}</div>
                </td>
                <td className="px-4 py-3">{i.quantity}</td>
                <td className="px-4 py-3 text-right">{formatPrice(i.line_total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card p-6">
        <h3 className="mb-3 font-semibold">Status timeline</h3>
        <ul className="space-y-2 text-sm">
          {data.history.map((h) => (
            <li key={h.id} className="flex items-center justify-between">
              <span className="capitalize">{h.status}</span>
              <span className="text-ink-500">{new Date(h.created_at).toLocaleString()}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}
