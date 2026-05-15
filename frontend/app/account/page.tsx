"use client";

import { useMutation } from "@tanstack/react-query";
import { useState } from "react";

import { api } from "@/lib/api";
import { useAuth } from "@/lib/auth";
import type { User } from "@/types";

export default function ProfilePage() {
  const { user } = useAuth();
  const [form, setForm] = useState({
    first_name: user?.first_name ?? "",
    last_name:  user?.last_name ?? "",
  });
  const [message, setMessage] = useState<string | null>(null);

  const save = useMutation({
    mutationFn: () => api.patch<User>("/auth/me/", form),
    onSuccess: () => setMessage("Saved."),
  });

  return (
    <div className="card p-6">
      <h2 className="mb-4 font-semibold">Profile</h2>
      <form
        onSubmit={(e) => { e.preventDefault(); save.mutate(); }}
        className="space-y-4"
      >
        <div>
          <label className="label">Email</label>
          <input className="input" value={user?.email ?? ""} disabled />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="label">First name</label>
            <input
              className="input"
              value={form.first_name}
              onChange={(e) => setForm({ ...form, first_name: e.target.value })}
            />
          </div>
          <div>
            <label className="label">Last name</label>
            <input
              className="input"
              value={form.last_name}
              onChange={(e) => setForm({ ...form, last_name: e.target.value })}
            />
          </div>
        </div>
        <button className="btn-primary" disabled={save.isPending}>Save changes</button>
        {message && <p className="text-sm text-emerald-600">{message}</p>}
      </form>
    </div>
  );
}
