"use client";

import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus, Star, Trash2 } from "lucide-react";
import { useState } from "react";

import { api } from "@/lib/api";
import type { Address, Paginated } from "@/types";

const EMPTY: Omit<Address, "id" | "created_at"> = {
  kind: "home",
  recipient: "",
  phone: "",
  province: "",
  city: "",
  postal_code: "",
  line1: "",
  line2: "",
  is_default: false,
};

export default function AddressesPage() {
  const qc = useQueryClient();
  const { data } = useQuery({
    queryKey: ["addresses"],
    queryFn: () => api.get<Paginated<Address>>("/auth/addresses/"),
  });

  const [editing, setEditing] = useState<Partial<Address> | null>(null);

  const save = useMutation({
    mutationFn: (a: Partial<Address>) =>
      a.id ? api.patch(`/auth/addresses/${a.id}/`, a) : api.post("/auth/addresses/", a),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["addresses"] });
      setEditing(null);
    },
  });

  const remove = useMutation({
    mutationFn: (id: number) => api.delete(`/auth/addresses/${id}/`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["addresses"] }),
  });

  const setDefault = useMutation({
    mutationFn: (id: number) => api.post(`/auth/addresses/${id}/set_default/`),
    onSuccess: () => qc.invalidateQueries({ queryKey: ["addresses"] }),
  });

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <h2 className="font-semibold">Addresses</h2>
        <button className="btn-primary" onClick={() => setEditing(EMPTY)}>
          <Plus className="mr-1 h-4 w-4" /> Add address
        </button>
      </div>

      <div className="grid gap-3 md:grid-cols-2">
        {data?.results.map((a) => (
          <div key={a.id} className="card p-4">
            <div className="flex items-start justify-between">
              <div className="font-medium capitalize">{a.kind}</div>
              {a.is_default && (
                <span className="rounded-full bg-brand-50 px-2 py-0.5 text-xs text-brand-700">
                  Default
                </span>
              )}
            </div>
            <div className="mt-1 text-sm text-ink-600">
              {a.recipient} · {a.phone}<br />
              {a.line1}{a.line2 ? `, ${a.line2}` : ""}<br />
              {a.city}, {a.province} {a.postal_code}
            </div>
            <div className="mt-3 flex gap-3 text-sm">
              <button onClick={() => setEditing(a)} className="text-brand-700 hover:underline">Edit</button>
              {!a.is_default && (
                <button onClick={() => setDefault.mutate(a.id)} className="text-ink-600 hover:underline">
                  <Star className="mr-1 inline h-3.5 w-3.5" /> Make default
                </button>
              )}
              <button onClick={() => remove.mutate(a.id)} className="text-ink-600 hover:underline">
                <Trash2 className="mr-1 inline h-3.5 w-3.5" /> Delete
              </button>
            </div>
          </div>
        ))}
      </div>

      {editing && <AddressForm value={editing} onCancel={() => setEditing(null)}
                                onSubmit={(v) => save.mutate(v)} saving={save.isPending} />}
    </div>
  );
}

function AddressForm({
  value, onSubmit, onCancel, saving,
}: {
  value: Partial<Address>;
  onSubmit: (a: Partial<Address>) => void;
  onCancel: () => void;
  saving: boolean;
}) {
  const [form, setForm] = useState(value);
  const set = (k: keyof Address) => (e: React.ChangeEvent<HTMLInputElement>) =>
    setForm({ ...form, [k]: e.target.value });

  return (
    <div className="fixed inset-0 z-40 flex items-center justify-center bg-black/40 p-4">
      <form
        className="card w-full max-w-lg space-y-3 p-6"
        onSubmit={(e) => { e.preventDefault(); onSubmit(form); }}
      >
        <h3 className="font-semibold">{form.id ? "Edit address" : "Add address"}</h3>
        <div className="grid grid-cols-2 gap-3">
          <div><label className="label">Recipient</label>
            <input className="input" required value={form.recipient ?? ""} onChange={set("recipient")} /></div>
          <div><label className="label">Phone</label>
            <input className="input" required value={form.phone ?? ""} onChange={set("phone")} /></div>
        </div>
        <div><label className="label">Address line 1</label>
          <input className="input" required value={form.line1 ?? ""} onChange={set("line1")} /></div>
        <div><label className="label">Address line 2</label>
          <input className="input" value={form.line2 ?? ""} onChange={set("line2")} /></div>
        <div className="grid grid-cols-3 gap-3">
          <div><label className="label">City</label>
            <input className="input" required value={form.city ?? ""} onChange={set("city")} /></div>
          <div><label className="label">Province</label>
            <input className="input" required value={form.province ?? ""} onChange={set("province")} /></div>
          <div><label className="label">Postal code</label>
            <input className="input" required value={form.postal_code ?? ""} onChange={set("postal_code")} /></div>
        </div>
        <label className="flex items-center gap-2 text-sm">
          <input type="checkbox" checked={form.is_default ?? false}
                 onChange={(e) => setForm({ ...form, is_default: e.target.checked })} />
          Set as default address
        </label>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" className="btn-secondary" onClick={onCancel}>Cancel</button>
          <button className="btn-primary" disabled={saving}>{saving ? "Saving…" : "Save"}</button>
        </div>
      </form>
    </div>
  );
}
