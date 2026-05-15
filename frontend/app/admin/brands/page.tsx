"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import { DataTable } from "@/components/admin/DataTable";
import { PageHeader } from "@/components/admin/PageHeader";
import { api } from "@/lib/api";
import { fetchBrands } from "@/lib/queries";
import type { Brand } from "@/types";

export default function AdminBrandsPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["brands"], queryFn: fetchBrands });
  const [draft, setDraft] = useState<Partial<Brand>>({ name: "", country: "", is_featured: false });

  const create = useMutation({
    mutationFn: () => api.post("/catalog/brands/", draft),
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["brands"] });
                       setDraft({ name: "", country: "", is_featured: false }); },
  });

  const remove = useMutation({
    mutationFn: (slug: string) => api.delete(`/catalog/brands/${slug}/`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["brands"] }),
  });

  return (
    <>
      <PageHeader title="Brands" />

      <div className="card mb-6 p-4">
        <h3 className="mb-3 font-semibold">Add brand</h3>
        <div className="grid grid-cols-3 gap-2">
          <input className="input" placeholder="Name" value={draft.name ?? ""}
                 onChange={(e) => setDraft({ ...draft, name: e.target.value })} />
          <input className="input" placeholder="Country" value={draft.country ?? ""}
                 onChange={(e) => setDraft({ ...draft, country: e.target.value })} />
          <button className="btn-primary" onClick={() => create.mutate()} disabled={!draft.name}>
            <Plus className="mr-1 h-4 w-4" /> Create
          </button>
        </div>
      </div>

      <DataTable
        loading={isLoading}
        rows={data?.results ?? []}
        columns={[
          { key: "name", header: "Brand", render: (b) => b.name },
          { key: "country", header: "Country", render: (b) => b.country },
          { key: "featured", header: "Featured", render: (b) => (b.is_featured ? "Yes" : "—") },
          { key: "actions", header: "", className: "text-right w-12",
            render: (b) => (
              <button onClick={() => remove.mutate(b.slug)} className="text-ink-500 hover:text-brand-600">
                <Trash2 className="h-4 w-4" />
              </button>
            ),
          },
        ]}
      />
    </>
  );
}
