"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";

import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import { checkout, fetchCart } from "@/lib/queries";
import { formatPrice } from "@/lib/utils";
import type { Address, Paginated } from "@/types";

export default function CheckoutPage() {
  const router = useRouter();
  const qc = useQueryClient();
  const { user, hydrated } = useAuth();
  useEffect(() => {
    if (hydrated && !user) router.push("/login?next=/checkout");
  }, [user, hydrated, router]);

  const cart = useQuery({ queryKey: ["cart"], queryFn: fetchCart });
  const addresses = useQuery({
    queryKey: ["addresses"],
    queryFn: () => api.get<Paginated<Address>>("/auth/addresses/"),
    enabled: !!user,
  });

  const [addressId, setAddressId] = useState<number | null>(null);
  const [note, setNote] = useState("");

  useEffect(() => {
    if (addresses.data && !addressId) {
      const def = addresses.data.results.find((a) => a.is_default) ?? addresses.data.results[0];
      if (def) setAddressId(def.id);
    }
  }, [addresses.data, addressId]);

  const place = useMutation({
    mutationFn: () => checkout(addressId!, note),
    onSuccess: (order) => {
      qc.invalidateQueries({ queryKey: ["cart"] });
      router.push(`/account/orders/${order.uuid}`);
    },
  });

  if (!user) return null;
  if (!cart.data || !addresses.data) return <div className="container-page py-12">Loading…</div>;

  return (
    <div className="container-page py-8">
      <h1 className="mb-6 font-display text-3xl">Checkout</h1>
      <div className="grid gap-8 lg:grid-cols-[1fr_360px]">
        <div>
          <section className="card mb-6 p-5">
            <h2 className="mb-3 font-semibold">Shipping address</h2>
            {addresses.data.results.length === 0 ? (
              <p className="text-sm text-ink-500">
                You have no saved addresses.{" "}
                <a href="/account/addresses" className="text-brand-700 hover:underline">Add one →</a>
              </p>
            ) : (
              <ul className="space-y-2">
                {addresses.data.results.map((a) => (
                  <li key={a.id}>
                    <label className="flex cursor-pointer items-start gap-3 rounded-md border border-ink-100 p-3 has-[:checked]:border-brand-500 has-[:checked]:bg-brand-50">
                      <input
                        type="radio"
                        name="address"
                        checked={addressId === a.id}
                        onChange={() => setAddressId(a.id)}
                        className="mt-1"
                      />
                      <div className="text-sm">
                        <div className="font-medium">{a.recipient} · {a.phone}</div>
                        <div className="text-ink-600">
                          {a.line1}{a.line2 ? `, ${a.line2}` : ""}, {a.city}, {a.province} {a.postal_code}
                        </div>
                      </div>
                    </label>
                  </li>
                ))}
              </ul>
            )}
          </section>

          <section className="card p-5">
            <h2 className="mb-3 font-semibold">Order note</h2>
            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              rows={3}
              className="input"
              placeholder="Any special instructions?"
            />
          </section>
        </div>

        <aside className="card sticky top-24 h-fit p-5">
          <h3 className="mb-3 font-semibold">Order summary</h3>
          <ul className="space-y-2 text-sm">
            {cart.data.items.map((i) => (
              <li key={i.id} className="flex justify-between gap-2">
                <span className="truncate">{i.variant.product_name} × {i.quantity}</span>
                <span>{formatPrice(i.line_total)}</span>
              </li>
            ))}
          </ul>
          <hr className="my-4 border-ink-100" />
          <div className="flex justify-between font-semibold">
            <span>Total</span>
            <span>{formatPrice(cart.data.subtotal)}</span>
          </div>
          <button
            className="btn-primary mt-5 w-full"
            disabled={!addressId || place.isPending}
            onClick={() => place.mutate()}
          >
            {place.isPending ? "Placing…" : "Place order (Cash on delivery)"}
          </button>
          {place.error && (
            <p className="mt-2 text-xs text-brand-600">{(place.error as Error).message}</p>
          )}
        </aside>
      </div>
    </div>
  );
}
