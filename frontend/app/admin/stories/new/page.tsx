"use client";

import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { useState } from "react";

import { PageHeader } from "@/components/admin/PageHeader";
import { apiFetch } from "@/lib/api";
import type { StoryDetail } from "@/types";

export default function NewStoryPage() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [cover, setCover] = useState<File | null>(null);
  const [sortOrder, setSortOrder] = useState(0);

  const create = useMutation({
    mutationFn: async () => {
      const fd = new FormData();
      fd.append("title", title);
      fd.append("sort_order", String(sortOrder));
      fd.append("is_active", "true");
      if (cover) fd.append("cover", cover);
      return apiFetch<StoryDetail>("/stories/", { method: "POST", body: fd });
    },
    onSuccess: (s) => router.push(`/admin/stories/${s.slug}`),
  });

  return (
    <>
      <PageHeader title="New story" />
      <form
        onSubmit={(e) => { e.preventDefault(); create.mutate(); }}
        className="card max-w-xl space-y-4 p-6"
      >
        <div>
          <label className="label">Title</label>
          <input required className="input" value={title} onChange={(e) => setTitle(e.target.value)} />
        </div>
        <div>
          <label className="label">Cover image</label>
          <input required type="file" accept="image/*"
                 onChange={(e) => setCover(e.target.files?.[0] ?? null)} />
        </div>
        <div>
          <label className="label">Sort order</label>
          <input type="number" className="input w-32" value={sortOrder}
                 onChange={(e) => setSortOrder(Number(e.target.value))} />
        </div>
        <button className="btn-primary" disabled={create.isPending}>
          {create.isPending ? "Creating…" : "Create"}
        </button>
      </form>
    </>
  );
}
