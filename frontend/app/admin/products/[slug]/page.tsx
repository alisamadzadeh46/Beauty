"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { useEffect, useState } from "react";

import { PageHeader } from "@/components/admin/PageHeader";
import { api } from "@/lib/api";
import { fetchBrands, fetchCategoryTree, fetchProduct } from "@/lib/queries";
import type { Category, ProductDetail, ProductVariant } from "@/types";

function flatten(tree: Category[], depth = 0): { id: number; label: string }[] {
  const out: { id: number; label: string }[] = [];
  for (const node of tree) {
    out.push({ id: node.id, label: `${"— ".repeat(depth)}${node.name}` });
    if (node.children?.length) out.push(...flatten(node.children, depth + 1));
  }
  return out;
}

export default function AdminProductEditPage({ params }: { params: { slug: string } }) {
  const { slug } = params;
  const qc = useQueryClient();
  const product = useQuery({ queryKey: ["admin", "product", slug], queryFn: () => fetchProduct(slug) });
  const brands = useQuery({ queryKey: ["brands"], queryFn: fetchBrands });
  const tree = useQuery({ queryKey: ["category-tree"], queryFn: fetchCategoryTree });

  const [form, setForm] = useState<Partial<ProductDetail> | null>(null);
  useEffect(() => { if (product.data) setForm(product.data); }, [product.data]);

  const save = useMutation({
    mutationFn: () => api.patch(`/catalog/products/${slug}/`, {
      name: form?.name,
      short_description: form?.short_description,
      description: form?.description,
      brand: typeof form?.brand === "object" ? form?.brand?.id : form?.brand,
      category: typeof form?.category === "object" ? form?.category?.id : form?.category,
      status: form?.status,
      is_featured: form?.is_featured,
    }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "product", slug] }),
  });

  if (!form) return <div>Loading…</div>;
  const flatCategories = tree.data ? flatten(tree.data) : [];

  return (
    <>
      <PageHeader title={form.name ?? "Edit product"} description={`Slug: ${slug}`} />

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <form
          onSubmit={(e) => { e.preventDefault(); save.mutate(); }}
          className="card space-y-4 p-6"
        >
          <div>
            <label className="label">Name</label>
            <input className="input" value={form.name ?? ""}
                   onChange={(e) => setForm({ ...form, name: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Brand</label>
              <select
                className="input"
                value={typeof form.brand === "object" ? form.brand?.id : (form.brand ?? 0)}
                onChange={(e) => setForm({ ...form, brand: Number(e.target.value) as never })}
              >
                {brands.data?.results.map((b) => <option key={b.id} value={b.id}>{b.name}</option>)}
              </select>
            </div>
            <div>
              <label className="label">Category</label>
              <select
                className="input"
                value={typeof form.category === "object" ? form.category?.id : (form.category ?? 0)}
                onChange={(e) => setForm({ ...form, category: Number(e.target.value) as never })}
              >
                {flatCategories.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
              </select>
            </div>
          </div>
          <div>
            <label className="label">Short description</label>
            <input className="input" value={form.short_description ?? ""}
                   onChange={(e) => setForm({ ...form, short_description: e.target.value })} />
          </div>
          <div>
            <label className="label">Description</label>
            <textarea className="input" rows={6} value={form.description ?? ""}
                      onChange={(e) => setForm({ ...form, description: e.target.value })} />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="label">Status</label>
              <select className="input" value={form.status ?? "draft"}
                      onChange={(e) => setForm({ ...form, status: e.target.value as never })}>
                <option value="draft">Draft</option>
                <option value="active">Active</option>
                <option value="archived">Archived</option>
              </select>
            </div>
            <label className="flex items-end gap-2 pb-2 text-sm">
              <input type="checkbox" checked={form.is_featured ?? false}
                     onChange={(e) => setForm({ ...form, is_featured: e.target.checked })} />
              Featured
            </label>
          </div>

          <div className="flex justify-end">
            <button className="btn-primary" disabled={save.isPending}>
              {save.isPending ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>

        <aside className="space-y-4">
          <VariantsCard slug={slug} variants={form.variants ?? []}
                        onChange={() => qc.invalidateQueries({ queryKey: ["admin", "product", slug] })} />
        </aside>
      </div>
    </>
  );
}

function VariantsCard({
  slug, variants, onChange,
}: { slug: string; variants: ProductVariant[]; onChange: () => void }) {
  const [draft, setDraft] = useState<{ sku: string; name: string; price: string; stock: number }>(
    { sku: "", name: "", price: "", stock: 0 },
  );

  const create = useMutation({
    mutationFn: () => api.post(`/catalog/products/${slug}/variants/`, draft),
    onSuccess: () => { setDraft({ sku: "", name: "", price: "", stock: 0 }); onChange(); },
  });

  const remove = useMutation({
    mutationFn: (id: number) => api.delete(`/catalog/products/${slug}/variants/${id}/`),
    onSuccess: onChange,
  });

  return (
    <div className="card p-5">
      <h3 className="mb-3 font-semibold">Variants</h3>
      <ul className="mb-4 space-y-2">
        {variants.map((v) => (
          <li key={v.id} className="flex items-center justify-between rounded-md bg-ink-50 px-3 py-2 text-sm">
            <span>
              <span className="font-medium">{v.name || v.sku}</span>
              <span className="ml-2 text-ink-500">${v.price} · {v.stock}× stock</span>
            </span>
            <button onClick={() => remove.mutate(v.id)} className="text-ink-500 hover:text-brand-600">
              <Trash2 className="h-4 w-4" />
            </button>
          </li>
        ))}
      </ul>
      <div className="space-y-2 border-t border-ink-100 pt-3 text-sm">
        <input className="input" placeholder="SKU" value={draft.sku}
               onChange={(e) => setDraft({ ...draft, sku: e.target.value })} />
        <input className="input" placeholder="Name (e.g. 50ml)" value={draft.name}
               onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
        <div className="grid grid-cols-2 gap-2">
          <input className="input" placeholder="Price" value={draft.price}
                 onChange={(e) => setDraft({ ...draft, price: e.target.value })} />
          <input className="input" type="number" placeholder="Stock" value={draft.stock}
                 onChange={(e) => setDraft({ ...draft, stock: Number(e.target.value) })} />
        </div>
        <button onClick={() => create.mutate()} className="btn-secondary w-full" disabled={create.isPending}>
          <Plus className="mr-1 h-4 w-4" /> Add variant
        </button>
      </div>
    </div>
  );
}
