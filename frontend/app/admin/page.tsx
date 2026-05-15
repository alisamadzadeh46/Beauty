"use client";

import { useQuery } from "@tanstack/react-query";
import { Package, ShoppingBag, Users as UsersIcon } from "lucide-react";

import { api } from "@/lib/api";
import { fetchProducts } from "@/lib/queries";
import { formatPrice } from "@/lib/utils";
import type { Order, Paginated, User } from "@/types";

export default function AdminDashboard() {
  const products = useQuery({
    queryKey: ["admin", "products-count"],
    queryFn: () => fetchProducts({ page_size: 1 }),
  });
  const orders = useQuery({
    queryKey: ["admin", "orders-recent"],
    queryFn: () => api.get<Paginated<Order>>("/orders/admin/", { params: { page_size: 10 } }),
  });
  const users = useQuery({
    queryKey: ["admin", "users-count"],
    queryFn: () => api.get<Paginated<User>>("/auth/admin/users/", { params: { page_size: 1 } }),
  });

  const revenue = (orders.data?.results ?? [])
    .filter((o) => o.status !== "cancelled" && o.status !== "returned")
    .reduce((sum, o) => sum + Number(o.total), 0);

  return (
    <>
      <h1 className="mb-6 font-display text-2xl">Dashboard</h1>
      <div className="grid gap-4 md:grid-cols-4">
        <Stat label="Products"           value={products.data?.count ?? "…"} icon={Package} />
        <Stat label="Customers"          value={users.data?.count ?? "…"}    icon={UsersIcon} />
        <Stat label="Orders (recent)"    value={orders.data?.count ?? "…"}   icon={ShoppingBag} />
        <Stat label="Revenue (recent)"   value={formatPrice(revenue)}        icon={ShoppingBag} />
      </div>

      <div className="card mt-8 overflow-hidden">
        <h2 className="border-b border-ink-100 px-5 py-3 text-sm font-semibold">Recent orders</h2>
        <table className="w-full text-sm">
          <thead className="bg-ink-50 text-left text-xs uppercase text-ink-500">
            <tr><th className="px-4 py-2">Order</th><th>Customer</th><th>Status</th><th className="text-right">Total</th></tr>
          </thead>
          <tbody>
            {orders.data?.results.map((o) => (
              <tr key={o.uuid} className="border-t border-ink-50">
                <td className="px-4 py-2 font-medium">{o.number}</td>
                <td className="px-4 py-2">{o.recipient}</td>
                <td className="px-4 py-2 capitalize">{o.status}</td>
                <td className="px-4 py-2 text-right">{formatPrice(o.total)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </>
  );
}

function Stat({ label, value, icon: Icon }: { label: string; value: React.ReactNode; icon: React.ElementType }) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between">
        <span className="text-sm text-ink-500">{label}</span>
        <Icon className="h-4 w-4 text-ink-400" />
      </div>
      <div className="mt-2 text-2xl font-semibold">{value}</div>
    </div>
  );
}
