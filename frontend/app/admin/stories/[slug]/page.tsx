"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Trash2 } from "lucide-react";
import { useState } from "react";

import { PageHeader } from "@/components/admin/PageHeader";
import { apiFetch } from "@/lib/api";
import { fetchStory } from "@/lib/queries";

export default function EditStoryPage({ params }: { params: { slug: string } }) {
  const { slug } = params;
  const qc = useQueryClient();
  const story = useQuery({ queryKey: ["admin", "story", slug], queryFn: () => fetchStory(slug) });

  const [draft, setDraft] = useState<{ caption: string; cta_label: string; cta_url: string; image: File | null }>(
    { caption: "", cta_label: "", cta_url: "", image: null },
  );

  const addSlide = useMutation({
    mutationFn: async () => {
      const fd = new FormData();
      fd.append("caption", draft.caption);
      fd.append("cta_label", draft.cta_label);
      fd.append("cta_url", draft.cta_url);
      fd.append("media_kind", "image");
      if (draft.image) fd.append("image", draft.image);
      return apiFetch(`/stories/${slug}/slides/`, { method: "POST", body: fd });
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["admin", "story", slug] });
      setDraft({ caption: "", cta_label: "", cta_url: "", image: null });
    },
  });

  const deleteSlide = useMutation({
    mutationFn: (id: number) => apiFetch(`/stories/${slug}/slides/${id}/`, { method: "DELETE" }),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "story", slug] }),
  });

  if (!story.data) return <div>Loading…</div>;

  return (
    <>
      <PageHeader title={story.data.title} description={`Slug: ${slug}`} />

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="card overflow-hidden">
          <h3 className="border-b border-ink-100 px-4 py-3 text-sm font-semibold">Slides</h3>
          {story.data.slides.length === 0 ? (
            <div className="p-6 text-sm text-ink-500">No slides yet.</div>
          ) : (
            <ul className="divide-y divide-ink-50">
              {story.data.slides.map((s) => (
                <li key={s.id} className="flex items-center gap-3 p-3">
                  {s.image && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={s.image} alt="" className="h-16 w-12 rounded object-cover" />
                  )}
                  <div className="flex-1 text-sm">
                    {s.caption && <div className="font-medium">{s.caption}</div>}
                    {s.cta_label && <div className="text-ink-500">CTA: {s.cta_label}</div>}
                  </div>
                  <button onClick={() => deleteSlide.mutate(s.id)} className="text-ink-400 hover:text-brand-600">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>

        <aside className="card p-5">
          <h3 className="mb-3 font-semibold">Add slide</h3>
          <div className="space-y-2 text-sm">
            <input className="input" placeholder="Caption" value={draft.caption}
                   onChange={(e) => setDraft({ ...draft, caption: e.target.value })} />
            <input className="input" placeholder="CTA label" value={draft.cta_label}
                   onChange={(e) => setDraft({ ...draft, cta_label: e.target.value })} />
            <input className="input" placeholder="CTA URL" value={draft.cta_url}
                   onChange={(e) => setDraft({ ...draft, cta_url: e.target.value })} />
            <input type="file" accept="image/*"
                   onChange={(e) => setDraft({ ...draft, image: e.target.files?.[0] ?? null })} />
            <button className="btn-primary w-full" disabled={!draft.image || addSlide.isPending}
                    onClick={() => addSlide.mutate()}>
              <Plus className="mr-1 h-4 w-4" /> Add
            </button>
          </div>
        </aside>
      </div>
    </>
  );
}
