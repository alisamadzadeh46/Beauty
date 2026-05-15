"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ChevronRight, Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import { PageHeader } from "@/components/admin/PageHeader";
import { api } from "@/lib/api";
import { fetchCategoryTree } from "@/lib/queries";
import type { Category } from "@/types";

export default function AdminCategoriesPage() {
  const qc = useQueryClient();
  const tree = useQuery({ queryKey: ["category-tree"], queryFn: fetchCategoryTree });
  const [draft, setDraft] = useState({ name: "", parent: 0 });

  const create = useMutation({
    mutationFn: () => api.post("/catalog/categories/",
      { name: draft.name, parent: draft.parent || null, is_active: true }),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["category-tree"] });
                       setDraft({ name: "", parent: 0 }); },
  });

  const remove = useMutation({
    mutationFn: (slug: string) => api.delete(`/catalog/categories/${slug}/`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["category-tree"] }),
  });

  return (
    <>
      <PageHeader title="Categories" />

      <div className="card mb-6 p-4">
        <h3 className="mb-3 font-semibold">Add category</h3>
        <div className="grid grid-cols-3 gap-2">
          <input className="input" placeholder="Name" value={draft.name}
                 onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
          <select className="input" value={draft.parent}
                  onChange={(e) => setDraft({ ...draft, parent: Number(e.target.value) })}>
            <option value={0}>No parent (top level)</option>
            {tree.data?.flatMap((c) => [
              <option key={c.id} value={c.id}>{c.name}</option>,
              ...(c.children?.map((cc) => (
                <option key={cc.id} value={cc.id}>— {cc.name}</option>
              )) ?? []),
            ])}
          </select>
          <button className="btn-primary" onClick={() => create.mutate()} disabled={!draft.name}>
            <Plus className="mr-1 h-4 w-4" /> Create
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {tree.data?.map((c) => <Node key={c.id} cat={c} onDelete={(slug) => remove.mutate(slug)} />)}
      </div>
    </>
  );
}

function Node({ cat, onDelete, depth = 0 }: { cat: Category; onDelete: (slug: string) => void; depth?: number }) {
  return (
    <div>
      <div
        className="card flex items-center justify-between px-4 py-2"
        style={{ marginLeft: depth * 16 }}
      >
        <span className="flex items-center gap-2 text-sm">
          {depth > 0 && <ChevronRight className="h-3 w-3 text-ink-400" />}
          {cat.name}
        </span>
        <button onClick={() => onDelete(cat.slug)} className="text-ink-400 hover:text-brand-600">
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
      {cat.children?.map((c) => <Node key={c.id} cat={c} onDelete={onDelete} depth={depth + 1} />)}
    </div>
  );
}
