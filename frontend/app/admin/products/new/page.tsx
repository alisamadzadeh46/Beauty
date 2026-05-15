"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { PageHeader } from "@/components/admin/PageHeader";
import { api } from "@/lib/api";
import { fetchBrands, fetchCategoryTree } from "@/lib/queries";
import type { Category } from "@/types";

function flatten(tree: Category[], depth = 0): { id: number; label: string }[] {
  const out: { id: number; label: string }[] = [];
  for (const node of tree) {
    out.push({ id: node.id, label: `${"— ".repeat(depth)}${node.name}` });
    if (node.children?.length) out.push(...flatten(node.children, depth + 1));
  }
  return out;
}

export default function NewProductPage() {
  const router = useRouter();
  const brands = useQuery({ queryKey: ["brands"], queryFn: fetchBrands });
  const tree = useQuery({ queryKey: ["category-tree"], queryFn: fetchCategoryTree });
  const flatCategories = tree.data ? flatten(tree.data) : [];

  const [form, setForm] = useState({
    name: "", short_description: "", description: "",
    category: 0, brand: 0, status: "draft", is_featured: false,
  });

  const create = useMutation({
    mutationFn: () => api.post<{ slug: string }>("/catalog/products/", form),
    onSuccess: (p) => router.push(`/admin/products/${p.slug}`),
  });

  return (
    <>
      <PageHeader title="New product" />
      <form
        onSubmit={(e) => { e.preventDefault(); create.mutate(); }}
        className="card max-w-2xl space-y-4 p-6"
      >
        <div>
          <label className="label">Name</label>
          <input className="input" required value={form.name}
                 onChange={(e) => setForm({ ...form, name: e.target.value })} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Brand</label>
            <select className="input" required value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: Number(e.target.value) })}>
              <option value={0}>Select…</option>
              {brands.data?.results.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
            </select>
          </div>
          <div>
            <label className="label">Category</label>
            <select className="input" required value={form.category}
                    onChange={(e) => setForm({ ...form, category: Number(e.target.value) })}>
              <option value={0}>Select…</option>
              {flatCategories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </select>
          </div>
        </div>
        <div>
          <label className="label">Short description</label>
          <input className="input" value={form.short_description}
                 onChange={(e) => setForm({ ...form, short_description: e.target.value })} />
        </div>
        <div>
          <label className="label">Description</label>
          <textarea className="input" rows={5} value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })} />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">Status</label>
            <select className="input" value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}>
              <option value="draft">Draft</option>
              <option value="active">Active</option>
              <option value="archived">Archived</option>
            </select>
          </div>
          <label className="flex items-end gap-2 pb-2 text-sm">
            <input type="checkbox" checked={form.is_featured}
                   onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} />
            Featured
          </label>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={() => router.back()} className="btn-secondary">Cancel</button>
          <button className="btn-primary" disabled={create.isPending}>
            {create.isPending ? "Creating…" : "Create product"}
          </button>
        </div>
      </form>
    </>
  );
}
