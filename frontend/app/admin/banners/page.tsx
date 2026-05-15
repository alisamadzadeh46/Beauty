"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import { DataTable } from "@/components/admin/DataTable";
import { PageHeader } from "@/components/admin/PageHeader";
import { api, apiFetch } from "@/lib/api";
import { fetchBanners } from "@/lib/queries";

const PLACEMENTS = ["hero", "strip", "sidebar", "category"];

export default function AdminBannersPage() {
  const qc = useQueryClient();
  const { data, isLoading } = useQuery({ queryKey: ["banners-all"], queryFn: () => fetchBanners() });
  const [draft, setDraft] = useState<{ title: string; placement: string; cta_url: string; image: File | null }>(
    { title: "", placement: "hero", cta_url: "", image: null },
  );

  const create = useMutation({
    mutationFn: async () => {
      const fd = new FormData();
      fd.append("title", draft.title);
      fd.append("placement", draft.placement);
      fd.append("cta_url", draft.cta_url);
      fd.append("is_active", "true");
      if (draft.image) fd.append("image", draft.image);
      return apiFetch("/content/banners/", { method: "POST", body: fd });
    },
    onSuccess: () => { qc.invalidateQueries({ queryKey: ["banners-all"] });
                       setDraft({ title: "", placement: "hero", cta_url: "", image: null }); },
  });

  const remove = useMutation({
    mutationFn: (id: number) => api.delete(`/content/banners/${id}/`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["banners-all"] }),
  });

  return (
    <>
      <PageHeader title="Banners" />

      <div className="card mb-6 p-4">
        <h3 className="mb-3 font-semibold">Add banner</h3>
        <div className="grid grid-cols-2 gap-2 md:grid-cols-4">
          <input className="input" placeholder="Title" value={draft.title}
                 onChange={(e) => setDraft({ ...draft, title: e.target.value })} />
          <select className="input" value={draft.placement}
                  onChange={(e) => setDraft({ ...draft, placement: e.target.value })}>
            {PLACEMENTS.map((p) => <option key={p} value={p}>{p}</option>)}
          </select>
          <input className="input" placeholder="CTA URL" value={draft.cta_url}
                 onChange={(e) => setDraft({ ...draft, cta_url: e.target.value })} />
          <input type="file" accept="image/*"
                 onChange={(e) => setDraft({ ...draft, image: e.target.files?.[0] ?? null })} />
        </div>
        <button className="btn-primary mt-3" disabled={!draft.title || !draft.image}
                onClick={() => create.mutate()}>
          <Plus className="mr-1 h-4 w-4" /> Create
        </button>
      </div>

      <DataTable
        loading={isLoading}
        rows={data?.results ?? []}
        columns={[
          { key: "image", header: "",
            render: (b) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={b.image} alt="" className="h-10 w-16 rounded object-cover" />
            ),
          },
          { key: "title", header: "Title", render: (b) => b.title },
          { key: "placement", header: "Placement", render: (b) => b.placement },
          { key: "cta_url", header: "Link", render: (b) => b.cta_url },
          { key: "actions", header: "", className: "text-right w-12",
            render: (b) => (
              <button onClick={() => remove.mutate(b.id)} className="text-ink-400 hover:text-brand-600">
                <Trash2 className="h-4 w-4" />
              </button>
            ),
          },
        ]}
      />
    </>
  );
}
