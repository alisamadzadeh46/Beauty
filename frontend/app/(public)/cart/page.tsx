"use client";

// Cart is per-user/session — always render on demand, never cache.
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Minus, Plus, Trash2 } from "lucide-react";
import Image from "next/image";
import Link from "next/link";

import { imgSrc } from "@/lib/image";
import {
  decrementCartItem,
  deleteCartItem,
  fetchCart,
  incrementCartItem,
} from "@/lib/queries";
import { formatPrice } from "@/lib/utils";

export default function CartPage() {
  const qc = useQueryClient();
  const { data } = useQuery({ queryKey: ["cart"], queryFn: fetchCart });

  const inc = useMutation({ mutationFn: incrementCartItem,
                            onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }) });
  const dec = useMutation({ mutationFn: decrementCartItem,
                            onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }) });
  const del = useMutation({ mutationFn: deleteCartItem,
                            onSuccess: () => qc.invalidateQueries({ queryKey: ["cart"] }) });

  if (!data) return <div className="container-page py-12">Loading…</div>;

  if (!data.items.length) {
    return (
      <div className="container-page py-16 text-center">
        <h1 className="font-display text-3xl">Your cart is empty</h1>
        <p className="mt-2 text-ink-500">Discover something you’ll love.</p>
        <Link href="/products" className="btn-primary mt-6">Browse products</Link>
      </div>
    );
  }

  return (
    <div className="container-page py-8">
      <h1 className="mb-6 font-display text-3xl">Cart</h1>
      <div className="grid gap-8 lg:grid-cols-[1fr_320px]">
        <ul className="space-y-3">
          {data.items.map((item) => (
            <li key={item.id} className="card flex gap-3 p-3">
              <div className="relative h-24 w-24 shrink-0 overflow-hidden rounded-md bg-ink-50">
                {item.variant.image && (
                  <Image
                    src={imgSrc(item.variant.image)}
                    alt=""
                    fill
                    sizes="96px"
                    quality={70}
                    className="object-cover"
                  />
                )}
              </div>
              <div className="flex-1">
                <Link href={`/products/${item.variant.product_slug}`} className="font-medium">
                  {item.variant.product_name}
                </Link>
                <div className="text-sm text-ink-500">{item.variant.name}</div>
                <div className="mt-2 inline-flex items-center rounded-md border border-ink-200">
                  <button className="p-1.5" onClick={() => dec.mutate(item.id)}>
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className="w-8 text-center text-sm">{item.quantity}</span>
                  <button className="p-1.5" onClick={() => inc.mutate(item.id)}>
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
              <div className="text-right">
                <div className="font-semibold">{formatPrice(item.line_total)}</div>
                <button
                  className="mt-3 text-ink-400 hover:text-brand-600"
                  onClick={() => del.mutate(item.id)}
                  aria-label="Remove"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
        </ul>

        <aside className="card sticky top-24 h-fit p-5">
          <h3 className="mb-3 font-semibold">Order summary</h3>
          <div className="flex justify-between text-sm">
            <span>Subtotal</span>
            <span>{formatPrice(data.subtotal)}</span>
          </div>
          <div className="mt-1 flex justify-between text-sm text-ink-500">
            <span>Shipping</span>
            <span>calculated at checkout</span>
          </div>
          <hr className="my-4 border-ink-100" />
          <div className="flex justify-between font-semibold">
            <span>Total</span>
            <span>{formatPrice(data.subtotal)}</span>
          </div>
          <Link href="/checkout" className="btn-primary mt-5 w-full">Checkout</Link>
        </aside>
      </div>
    </div>
  );
}
