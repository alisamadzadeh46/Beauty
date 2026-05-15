"use client";

import { useQuery } from "@tanstack/react-query";
import { useState } from "react";

import { DataTable } from "@/components/admin/DataTable";
import { PageHeader } from "@/components/admin/PageHeader";
import { api } from "@/lib/api";
import type { Paginated, User } from "@/types";

export default function AdminUsersPage() {
  const [search, setSearch] = useState("");
  const { data, isLoading } = useQuery({
    queryKey: ["admin", "users", search],
    queryFn: () => api.get<Paginated<User>>("/auth/admin/users/",
      { params: { search, page_size: 50 } }),
  });

  return (
    <>
      <PageHeader title="Users" />
      <input
        className="input mb-4 max-w-sm"
        placeholder="Search…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
      />
      <DataTable
        loading={isLoading}
        rows={data?.results ?? []}
        columns={[
          { key: "email", header: "Email", render: (u) => u.email },
          { key: "name", header: "Name", render: (u) => u.full_name },
          { key: "staff", header: "Role",
            render: (u) => (u.is_staff ? "Staff" : "Customer") },
          { key: "created_at", header: "Joined",
            render: (u) => new Date(u.created_at).toLocaleDateString() },
        ]}
      />
    </>
  );
}
