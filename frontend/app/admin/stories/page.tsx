"use client";

import { useQuery } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import Link from "next/link";

import { DataTable } from "@/components/admin/DataTable";
import { PageHeader } from "@/components/admin/PageHeader";
import { fetchStories } from "@/lib/queries";

export default function AdminStoriesPage() {
  const { data, isLoading } = useQuery({ queryKey: ["admin", "stories"], queryFn: fetchStories });

  return (
    <>
      <PageHeader
        title="Stories"
        description="Instagram-style story highlights for the homepage."
        actions={
          <Link href="/admin/stories/new" className="btn-primary">
            <Plus className="mr-1 h-4 w-4" /> New story
          </Link>
        }
      />
      <DataTable
        loading={isLoading}
        rows={data?.results ?? []}
        columns={[
          { key: "title", header: "Title",
            render: (s) => (
              <Link href={`/admin/stories/${s.slug}`} className="font-medium hover:text-brand-700">
                {s.title}
              </Link>
            ),
          },
          { key: "slides", header: "Slides", render: (s) => s.slides_count },
          { key: "sort_order", header: "Order", render: (s) => s.sort_order },
        ]}
      />
    </>
  );
}
