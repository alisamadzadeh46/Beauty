"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Check, Star, X } from "lucide-react";
import { useState } from "react";

import { DataTable } from "@/components/admin/DataTable";
import { PageHeader } from "@/components/admin/PageHeader";
import { api } from "@/lib/api";
import type { Paginated, Review } from "@/types";

const STATUSES = ["", "pending", "approved", "rejected"];

export default function AdminReviewsPage() {
  const qc = useQueryClient();
  const [status, setStatus] = useState("pending");
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "reviews", status],
    queryFn: () => api.get<Paginated<Review>>("/reviews/admin/",
      { params: { status: status || undefined, page_size: 50 } }),
  });

  const approve = useMutation({
    mutationFn: (id: number) => api.post(`/reviews/admin/${id}/approve/`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "reviews"] }),
  });
  const reject = useMutation({
    mutationFn: (id: number) => api.post(`/reviews/admin/${id}/reject/`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["admin", "reviews"] }),
  });

  return (
    <>
      <PageHeader title="Reviews" description="Moderate customer reviews." />
      <div className="mb-4 flex gap-2">
        {STATUSES.map((s) => (
          <button
            key={s || "all"}
            onClick={() => setStatus(s)}
            className={`rounded-full border px-3 py-1 text-xs capitalize ${
              status === s ? "border-brand-500 bg-brand-50 text-brand-700" : "border-ink-200"
            }`}
          >
            {s || "all"}
          </button>
        ))}
      </div>

      <DataTable
        loading={isLoading}
        rows={data?.results ?? []}
        columns={[
          { key: "user", header: "Customer", render: (r) => r.user_name || r.user_email },
          { key: "product", header: "Product", render: (r) => r.product_slug },
          { key: "rating", header: "Rating",
            render: (r) => (
              <span className="flex">
                {Array.from({ length: r.rating }).map((_, i) => (
                  <Star key={i} className="h-3.5 w-3.5 fill-amber-400 text-amber-400" />
                ))}
              </span>
            ),
          },
          { key: "body", header: "Comment", render: (r) => <span className="line-clamp-2">{r.body}</span> },
          { key: "status", header: "Status", render: (r) => <span className="capitalize">{r.status}</span> },
          { key: "actions", header: "", className: "text-right w-32",
            render: (r) => (
              <div className="inline-flex gap-1">
                <button onClick={() => approve.mutate(r.id)}
                        className="rounded-md bg-emerald-50 p-1.5 text-emerald-700">
                  <Check className="h-4 w-4" />
                </button>
                <button onClick={() => reject.mutate(r.id)}
                        className="rounded-md bg-rose-50 p-1.5 text-rose-700">
                  <X className="h-4 w-4" />
                </button>
              </div>
            ),
          },
        ]}
      />
    </>
  );
}
